// Съёмные кузова на существующей раме. Узлы подвески и эффекты находятся в hvMonsterRig.
function monsterPanels(group,paint,pickup){
 const {B,C,S,rod,tube,slab,loft}=xKit(group);
 const black=hvStd.black(),chrome=hvStd.chrome(),dark=hvStd.dark(),lights=hvStd.lamp();
 const glass=hvM('monsterGlass',{color:0x07161e,roughness:.139,metalness:.43});
 const amber=hvM('monsterSignal',{color:0xff8214,roughness:.29});
 const edge=pickup?chrome:dark;
 const rise=pickup?2.657:2.55;
 // Линия пояса и объёмные панели крыльев.
 loft([[-2.483,.941,1.797,rise-.257,5],[-2.298,1.046,1.774,rise-.074,6],
  [-1.448,1.093,1.741,rise,6],[-.73,1.047,1.74,rise+.028,6],[.592,1.058,1.741,rise+.046,6],
  [1.504,1.085,1.742,pickup?2.181:2.665,6],[2.413,1.021,1.772,pickup?2.114:2.583,5]],paint);
 const cab=pickup?[[-1.063,.99,2.528,2.684,6],[-.607,.911,2.555,3.361,6],
  [-.454,.911,2.546,3.436,6],[.321,.903,2.552,3.427,6],[.459,.961,2.52,2.694,6]]:
  [[-.889,.982,2.477,2.639,6],[-.173,.864,2.501,3.197,6],[.712,.853,2.491,3.198,6],
   [1.463,.967,2.49,2.692,6]];
 loft(cab,paint);
 const [y,z,width,tilt]=pickup?[3.027,-.857,1.729,-.59]:[2.923,-.548,1.628,-.9];
 B(width,pickup?.74:.857,.039,glass,0,y,z).rotation.x=tilt;
 B(1.61,pickup?.598:.783,.044,glass,0,pickup?3.041:2.949,pickup?.419:1.118).rotation.x=pickup?.18:.978;
 for(const s of [-1,1]){
  const x=s*1.103;
  const pane=pickup?[[-.923,2.738],[-.57,3.293],[.226,3.302],[.288,2.725]]:
   [[-.69,2.672],[-.115,3.111],[.638,3.112],[1.264,2.689]];
  const paneX=s*(pickup?.948:.933);
  slab(pane,.048,glass,paneX);
  for(let j=0;j<4;j++){
   const a=pane[j],b=pane[(j+1)%4];
   rod([paneX,a[1],a[0]],[paneX,b[1],b[0]],.029,black);
  }
  rod([paneX,2.747,-.442],[s*1.186,2.862,-.559],.032,edge);
  S(.108,1.4,.714,.802,black,s*1.217,2.874,-.536);
  S(.081,1.4,.673,.41,chrome,s*1.217,2.874,-.47);
  for(const hub of [-1.45,1.45]){
   const f=[[-.839,1.81],[-.704,2.026],[-.409,2.138],[.414,2.138],[.734,2.017],[.824,1.81]];
   const strip=f.map(([dz,h])=>[x,h,hub+dz]);
   tube(strip,.092,paint);
   tube(strip.map(([x,y,z])=>[x+s*.048,y-.042,z]),.055,black);
   for(const [dx,h] of f)S(.021,1,1,1,chrome,x+s*.089,h,hub+dx);
  }
  rod([s*1.082,1.736,-.601],[s*1.082,1.736,.615],.052,edge);
  rod([s*1.037,rise-.179,.008],[s*1.037,rise-.179,.296],.023,edge);
  tube([[s*.217,rise-.158,-2.389],[s*.489,rise+.026,-1.653],[s*.623,rise+.039,-.965]],.029,paint);
  if(pickup){
   B(.146,.578,1.952,paint,s*.984,2.402,1.45);
   B(.163,.052,1.951,dark,s*.984,2.713,1.45);
   rod([s*.85,3.499,.54],[s*.842,2.719,1.879],.046,chrome);
   B(.116,.134,.082,amber,s*.977,2.353,-2.485);
   B(.091,.178,.065,lights,s*.891,2.397,2.464);
  }else{
   for(let i=0;i<3;i++)rod([s*.923,2.459,-1.963+.2*i],[s*1.179,2.85,-1.75+.2*i],.016,amber);
   for(const [i,c] of [0xff3506,0xff9108,0xffef94].entries()){
    const flame=hvM('flameEdge'+i,{color:c,roughness:.48});
    const a=2.184+.046*i;
    slab([[-2.125,a],[.496-i*.252,a+.107],[1.962-i*.421,a+.363],[.384-i*.195,a+.221],
     [1.042-i*.248,a+.328],[-.716,a+.212],[-1.535,a+.336],[-1.039,a+.127]],.009,flame,s*(1.107+.012*i));
   }
  }
 }
 if(pickup){
  B(1.973,.518,.122,paint,0,2.391,2.396);
  B(1.814,.061,1.843,dark,0,2.191,1.437);
  for(let i=-4;i<=4;i++)B(.041,.035,1.742,black,i*.182,2.232,1.446);
  B(.353,.095,.044,black,0,2.53,2.47);
  for(let i=-2;i<=2;i++)B(.149,.052,.093,amber,i*.297,3.424,-.447);
 }else{
  for(let i=-4;i<=4;i++)B(.089,.057,.314,black,i*.182,2.592,2.236).rotation.x=.121;
  B(2.024,.138,.157,chrome,0,1.869,2.423);
 }
}
