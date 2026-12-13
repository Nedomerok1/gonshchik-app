// Изумруд. Открытые колёса на исходной колее. Гранёная кабина и тёмные воздуховоды.
function emeraldRacer(v){
 const g=new THREE.Group(),body=new THREE.Group(),{B,C,S,loft,slab,rod,tube}=xKit(body);
 const paint=mat(v.color,.28,.45),gold=mat(0xd79625,.25,.68),dark=mat(0x030808,.34,.54);
 const glass=mat(0x012d2a,.139,.52),rim=mat(0x181c1f,.25,.55);
 const rubber=mat(0x060809,.89,.04),led=new THREE.MeshBasicMaterial({color:0x92c9b6});
 const red=mat(0x77050e,.32,.43),stop=new THREE.MeshBasicMaterial({color:0x5a0c0c});
 red.emissive.setHex(0xff1907);glass.flatShading=true;
 loft([[-2.328,.171,.329,.45],[-2.067,.211,.384,.542],[-1.368,.323,.416,.648],
  [-.895,.446,.374,.791],[-.341,.539,.322,.839],[.38,.523,.294,.824],[1.182,.339,.349,.754],[1.754,.227,.424,.634]],paint);
 loft([[-.691,.312,.713,.815,1.2],[-.185,.456,.761,1.239,1.45],[.22,.423,.771,1.391,1.36],
  [.565,.379,.781,1.333,1.4],[1.069,.286,.679,.933,1.6],[1.474,.22,.689,.763,1.6]],glass);
 B(1.57,.083,1.447,dark,0,.271,0);
 for(const s of [-1,1]){
  loft([[-.722,.143,.437,.732],[-.537,.209,.327,.809],[.057,.228,.306,.733],[.744,.152,.322,.576]],paint,s*.623);
  S(.127,1,.862,.37,dark,s*.623,.602,-.704);
  tube([[s*.137,.441,-2.29],[s*.165,.63,-1.509],[s*.246,.789,-.768],[s*.307,.812,-.508]],.017,gold);
  tube([[s*.291,.804,-.533],[s*.305,1.017,-.148],[s*.191,1.274,.2],[s*.179,1.242,.557],[s*.225,.793,1.161]],.018,gold);
  tube([[s*.781,.603,-.635],[s*.849,.586,-.212],[s*.779,.486,.646]],.016,gold);
  for(const z of [-1.2,1.2]){
   for(const a of [-1,1])for(const b of [-1,1])
    rod([s*.264,.521+a*.077,z+b*.246],[s*.981,.43+a*.073,z],.023,dark);
   rod([s*.347,.621,z+.19],[s*.822,.371,z],.019,gold);
  }
  rod([s*.226,.563,1.286],[s*.535,1.284,1.622],.047,dark);
  B(.066,.331,.437,paint,s*.938,1.245,1.637);
  B(.036,.216,.431,paint,s*.92,.398,-2.203);
  B(.253,.063,.041,led,s*.598,.386,-2.381);
  B(.341,.123,.061,red,s*.657,1.263,1.847);B(.267,.037,.027,stop,s*.657,1.27,1.888);
  for(let i=0;i<4;i++)B(.024,.175,.531,dark,s*(.203+i*.095),.273,1.324).rotation.x=-.233;
 }
 for(const [y,z,w] of [[.301,-2.227,1.849],[.405,-2.109,1.735],[1.291,1.623,1.89],[1.374,1.675,1.786]]){
  loft([[z-.188,w/2,y-.018,y+.019,6],[z,w/2,y-.016,y+.047,5],[z+.184,w/2,y+.059,y+.09,6]],paint);
  B(w,.029,.029,gold,0,y+.079,z+.188);
 }
 B(.631,.149,.036,dark,0,.412,-2.421);B(.64,.14,.046,dark,0,.564,1.759);
 if(mergeStyle)mergeStyle(body);body.name='fx_emeraldExterior';g.add(body);
 body.children.find(o=>o.material===stop).name='brakeStrip';
 g.userData={kind:v.id,wheels:[],low:true,collisionHalf:{x:1.16,z:2.1625},
  plateAt:{fy:.412,fz:-2.439,ry:.564,rz:1.782},
  headLamp:{x:.598,y:.386,z:-2.402,a:0,integrated:true},tailLamp:{x:.657,y:1.27,z:1.901,haloSize:.41},
  tailLights(on){led.color.setHex(on?0xd4ffed:0x92c9b6);red.emissiveIntensity=on?.91:0}
 };
 for(const z of [-1.2,1.2])for(const side of [-1,1]){
  const t=new THREE.Group(),s=new THREE.Group(),k=xKit(s);
  t.position.set(side*.98,.43,z);t.add(s);g.add(t);
  k.C(.43,.43,.34,rubber,0,0,0,null,36).rotation.z=Math.PI/2;
  k.C(.287,.287,.349,rim,0,0,0,null,30).rotation.z=Math.PI/2;
  k.P(new THREE.TorusGeometry(.258,.014,6,24),gold,side*.176,0,0).rotation.y=Math.PI/2;
  for(let j=0;j<8;j++)k.rod([side*.178,0,0],[side*.178,Math.cos(j*Math.PI/4)*.253,Math.sin(j*Math.PI/4)*.253],.022,gold);
  k.C(.079,.079,.052,paint,side*.185,0,0,null,8).rotation.z=Math.PI/2;
  if(mergeStyle)mergeStyle(s);g.userData.wheels.push({s,t,r:.43,f:z<0});
 }
 return g;
}
