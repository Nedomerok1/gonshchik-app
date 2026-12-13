function hotrodCar(v){const g=new THREE.Group(),K=xKit(g),{P,B,C,S,rod,tube,loft,slab,decal}=K;
 const paint=xM(v.color,.18,.45),black=xM(0x0b0c0f,.65,.2),chrome=xM(0xdde4ea,.14,.92),steel=xM(0x7d868e,.35,.85),red=xM(0xb3151f,.55,.1),gold=xM(0xe3ad3a,.25,.85),
  lamp=xM(0xfff3c8,.1,.2,0xffc95a,.9),tail=xM(0xe3242b,.25,.2,0x6a0508,1),glass=xGlass(0x6f93a6,.34);
 // рама-лонжероны
 for(const s of [-1,1]){B(.09,.12,3.55,black,s*.36,.38,-.1);rod([s*.36,.38,-1.82],[s*.36,.5,-2.02],.05,black)}
 // кабина: низкая «чопнутая» крыша
 slab([[.12,.4],[.12,1.02],[1.5,1.04],[1.72,.92],[1.74,.55],[1.55,.4]],1.18,paint,0);
 slab([[.2,1.34],[.28,1.45],[.6,1.5],[1.28,1.48],[1.46,1.36]],1.16,paint,0);
 B(.86,.012,.62,black,0,1.498,.82);
 for(const s of [-1,1]){
  rod([s*.555,1.0,.17],[s*.555,1.37,.26],.035,paint);rod([s*.555,1.02,.82],[s*.555,1.38,.82],.028,chrome);
  slab([[1.1,1.02],[1.1,1.38],[1.44,1.38],[1.5,1.02]],.07,paint,s*.555);
  B(.015,.34,.62,glass,s*.55,1.2,.5);B(.015,.34,.25,glass,s*.55,1.2,.96);
  B(.012,.55,.012,black,s*.598,.72,.2);B(.012,.55,.012,black,s*.598,.72,1.05);B(.03,.03,.16,chrome,s*.61,.88,.92);
  // пламя по капоту и дверям
  const f=decal(.828,.40,768,168,xFlameDraw,s*.593,.716,.627);f.rotation.y=-Math.PI/2;
  rod([s*.298,.82,-1.73],[s*.345,.95,.12],.014,chrome);
  rod([s*.301,.72,-1.73],[s*.53,.72,-1.8],.016,chrome);
  // задние крылья и широкие колёса с белой боковиной
  const fd=P(new THREE.CylinderGeometry(.562,.562,.394,28,1,true,-.15,Math.PI+.3),paint,s*.83,.5,1.18);fd.rotation.z=Math.PI/2;
  const lip=P(new THREE.TorusGeometry(.562,.016,8,32,Math.PI+.3),chrome,s*1.027,.5,1.18);lip.rotation.set(0,Math.PI/2,0);lip.rotateZ(-.15);
  v2Wheel(g,s,s*.84,1.18,.48,{wheel:'dish',wc:0xdde4ea,tw:.36,cal:0xb3151f});
  v2Wheel(g,s,s*.86,-1.52,.33,{wheel:'multi',wc:0xdde4ea,tw:.2,cal:0xb3151f});
  // Боковины поворачиваются и ходят вместе с шинами.
  for(const wheel of g.userData.wheels.slice(-2)){
   const w=P(new THREE.TorusGeometry(wheel.f?.265:.37,wheel.f?.014:.022,8,36),xM(0xf1ede0,.6,0),s*(wheel.f?.101:.181),0,0,wheel.s);
   w.rotation.y=Math.PI/2;w.name='whitewall';
  }
  // открытая передняя подвеска
  rod([s*.36,.34,-1.52],[s*.74,.35,-1.52],.035,chrome);rod([s*.34,.4,-.75],[s*.7,.34,-1.5],.022,chrome);rod([s*.36,.55,-1.5],[s*.7,.42,-1.52],.014,steel);
  // фары-ведёрки на стойках
  rod([s*.36,.45,-1.78],[s*.55,.72,-1.8],.022,chrome);
  const hb=P(new THREE.SphereGeometry(.15,20,14,0,Math.PI*2,0,Math.PI/2),chrome,s*.56,.78,-1.8);hb.rotation.x=Math.PI/2;hb.scale.y=1.35;
  S(.138,1,1,.3,lamp,s*.56,.78,-1.81);const rg=P(new THREE.TorusGeometry(.142,.016,8,28),chrome,s*.56,.78,-1.815);
  // восемь выхлопных патрубков и боковые трубы
  for(let i=0;i<4;i++){const z=-1.18+i*.24;tube([[s*.24,.86,z],[s*.43,.88,z+.02],[s*.62,.7,z+.1],[s*.68,.42,z+.24]],.043,chrome)}
  tube([[s*.68,.42,-.96],[s*.69,.36,-.2],[s*.69,.34,.35],[s*.69,.34,.62]],.075,chrome);
  C(.095,.075,.14,chrome,s*.69,.34,.68,null,18,1).rotation.x=Math.PI/2;C(.07,.07,.01,black,s*.69,.34,.66).rotation.x=Math.PI/2;
  // фонари-капли
  S(.075,1,1,.9,tail,s*.43,.74,1.74);const tr=P(new THREE.TorusGeometry(.078,.012,8,20),chrome,s*.43,.74,1.745);
  // зеркало
  rod([s*.56,.98,.18],[s*.72,1.12,.14],.01,chrome);S(.06,.9,1,.6,chrome,s*.73,1.13,.14)}
 // ветровое стекло и козырёк
 B(1.08,.36,.015,glass,0,1.19,.22).rotation.x=.24;B(1.14,.035,.05,chrome,0,1.015,.14);B(.025,.38,.025,chrome,0,1.19,.215).rotation.x=.24;
 B(1.14,.03,.18,paint,0,1.395,.14).rotation.x=.3;
 B(.8,.24,.015,glass,0,1.2,1.485).rotation.x=-.42;
 // моторный отсек: V8 с нагнетателем
 B(.4,.34,1.1,steel,0,.6,-.82);for(const s of [-1,1]){const h=B(.22,.2,1.04,red,s*.19,.82,-.82);h.rotation.z=-s*.55;const c=B(.14,.06,.98,chrome,s*.245,.915,-.82);c.rotation.z=-s*.55}
 B(.3,.14,.66,chrome,0,.95,-.82);for(let i=0;i<7;i++)B(.32,.025,.03,steel,0,.97,-1.08+i*.087);
 B(.34,.15,.46,chrome,0,1.1,-.82);for(const s of [-1,1])C(.062,.062,.5,chrome,s*.17,1.1,-.82,null,16).rotation.x=Math.PI/2;
 const sc=slab([[-1.1,1.18],[-1.13,1.36],[-.98,1.39],[-.62,1.3],[-.58,1.18]],.32,paint,0);B(.28,.13,.012,black,0,1.285,-1.128).rotation.x=-.08;
 for(const x of [-.07,.07]){const f=C(.05,.05,.02,gold,x,1.285,-1.14,null,16);f.rotation.x=Math.PI/2}
 C(.13,.13,.05,black,0,.95,-1.2).rotation.x=Math.PI/2;C(.07,.07,.05,black,0,.68,-1.42).rotation.x=Math.PI/2;
 tube([[.0,1.02,-1.22],[.12,.9,-1.25],[.065,.66,-1.44],[-.07,.68,-1.44],[-.12,.92,-1.25],[0,1.02,-1.22]],.014,black);
 // решётка радиатора «водопад»
 const sh=[[-.3,.34],[-.34,.9],[-.22,1.06],[0,1.12],[.22,1.06],[.34,.9],[.3,.34],[-.3,.34]];
 tube(sh.map(p=>[p[0],p[1],-1.78]),.04,chrome);B(.58,.62,.1,black,0,.66,-1.72);
 for(let i=-6;i<=6;i++)B(.016,.62+(.1-Math.abs(i)*.016),.03,chrome,i*.046,.69,-1.79);S(.04,1,1,1,gold,0,1.17,-1.78);
 tube([[-.74,.3,-1.62],[0,.26,-1.66],[.74,.3,-1.62]],.035,chrome);
 // перегородка, багажник, бензобак, бампер
 B(1.16,.62,.1,paint,0,.71,.12);C(.17,.17,1.02,chrome,0,.5,1.82,null,24).rotation.z=Math.PI/2;for(const s of [-1,1])C(.175,.175,.05,black,s*.3,.5,1.82,null,24).rotation.z=Math.PI/2;
 for(let i=0;i<6;i++)B(.5,.014,.016,black,0,.82+i*.028,1.738-i*.004);
 B(1.1,.07,.06,chrome,0,.32,1.86);
 // пилот
 S(.13,1,1,1,xM(0xf2c14e,.3,.5),-.25,1.19,.62);B(.34,.26,.2,black,-.25,.98,.66);const w=P(new THREE.TorusGeometry(.13,.018,8,24),black,-.25,1.02,.36);w.rotation.x=-.4;
 for(const w of g.userData.wheels)w.t.position.y=w.r+.002;
 return xFinish(g,v,{plate:{fy:.36,fz:-1.88,ry:.82,rz:1.775},tail:{x:.43,y:.74,z:1.81,haloSize:.44,faces:[-1,1].map(s=>[s*.43,.74,1.81,.053,.053])},
  head:{x:.56,y:.78,z:-1.852,a:0,integrated:true,centered:true,haloSize:.92}})}
