// Кабины зимней серии и «Изумруда». Первая сборка только при выборе вида водителя.
const seasonalEyes={
 "ny_ginger": [
  1.22,
  -0.339,
  11890735,
  16770731
 ],
 "ny_elka": [
  1.19,
  -0.38,
  2056104,
  14075809
 ],
 "ny_deer": [
  1.69,
  -0.402,
  6305061,
  14980162
 ],
 "ny_sleigh": [
  1.31,
  0,
  10033458,
  16366926
 ],
 "ny_comet": [
  0.97,
  -0.293,
  1652822,
  8773119
 ],
 "ny_bolid": [
  0.88,
  0,
  10424350,
  16765495
 ],
 "emerald": [
  0.96,
  0,
  156492,
  13541703
 ]
};
function setSeasonalEyes(list){
 for(const v of list){
  const key=v.id==='fx_emerald'?'emerald':v.id,p=seasonalEyes[key];
  if(p){v.ck=key;v.camY=p[0];v.camX=p[1]}
 }
}
function makeSeasonalCabin(key){
 const cfg=seasonalEyes[key];if(!cfg||fxCkSets[key])return;
 const volga=key==='ny_elka',sleigh=key==='ny_sleigh',deer=key==='ny_deer',ginger=key==='ny_ginger';
 const ice=key==='ny_comet',green=key==='emerald',race=green||key==='ny_bolid';
 const mid=-cfg[1],wide=deer?.89:ice?.88:volga?.82:ginger?.746:sleigh?.627:.405;
 const g=new THREE.Group(),shell=new THREE.Group(),wheel=new THREE.Group();
 const {B,P,S,C,rod,tube,loft}=xKit(shell);
 const frame=mat(cfg[2],.46,.25),trim=mat(cfg[3],.31,.47),black=mat(0x12161a,.8,.13);
 const leather=mat(volga?0x693626:ginger?0x713420:deer?0x323336:sleigh?0x6a1422:0x242833,.87,.04);
 const steel=mat(0xc2c7c7,.24,.66),lamp=new THREE.MeshBasicMaterial({color:cfg[3]});
 const near=deer?-.835:ice?-.992:-.904,back=race?.638:sleigh?.879:deer?1.834:1.49;
 g.userData.seasonal=true;g.name=key+'Cabin';g.visible=false;g.add(shell);shell.name=key+'Trim';
 const cushion=(x,z,size)=>{
  B(size,.115,.45,leather,x,-.595,z-.148);
  B(size,.457,.115,leather,x,-.369,z).rotation.x=.13;
  for(let j=-2;j<=2;j++)B(.012,.36,.013,black,x+j*size*.15,-.375,z-.054).rotation.x=.13;
  for(const s of [-1,1])S(.093,.72,2.53,.98,frame,x+s*size*.46,-.361,z-.07);
 };
 B(wide*2,.062,back-near+.2,black,mid,-.673,(back+near)/2);
 cushion(0,.378,race?.424:.444);
 if(race||sleigh){
  B(wide*2,.396,.095,frame,0,-.296,back);
  for(const s of [-1,1]){
   const x=s*wide;
   loft([[near-.41,.025,-.604,-.212],[near,.055,-.609,-.168],[-.19,.077,-.675,-.129],[back,.08,-.667,-.087]],frame,x);
   tube([[x,-.223,near-.38],[x,-.161,near],[x,-.127,-.18],[x,-.077,back]],.016,trim);
   if(race){
    rod([x,-.26,near],[s*.613,-.171,near+.063],.016,black);
    B(.16,.084,.069,frame,s*.642,-.15,near+.074);
    B(.138,.062,.01,steel,s*.642,-.15,near+.111);
   }else{
    tube([[x,-.166,near],[x,-.06,near-.334],[x,-.132,near-.425],[x,-.23,near-.318]],.026,trim);
    S(.089,1,1,1,trim,x,-.219,near-.327);
   }
  }
  if(sleigh){
   S(.315,1.14,1.03,.734,frame,.162,-.205,.796);
   S(.102,1.21,.68,1,trim,.163,.091,.794);
   for(let i=-2;i<=2;i++)B(.058,.022,.341,leather,i*.077,-.175,-.82).rotation.x=.082;
  }else{
   B(.25,.194,.115,leather,0,-.044,.441);
   for(const s of [-1,1])rod([s*.29,-.235,.59],[s*.121,.162,.593],.034,green?trim:black);
   rod([-.123,.16,.593],[.123,.16,.593],.034,frame);
   loft([[-2.34,.056,-.391,-.275],[-1.46,.206,-.38,-.171],[near,.37,-.548,-.202]],frame,0);
   if(!green)for(let i=-3;i<=3;i++)S(.017,1,1,1,i%2?lamp:steel,i*.084,-.177,-1.004);
  }
 }else{
  const top=deer?.365:ice?.214:.295;
  B(wide*1.96,.059,back+.43,leather,mid,top,(back-.43)/2);
  B(wide*1.87,.064,.067,black,mid,top-.024,-.409);
  B(wide*1.91,.105,.1,black,mid,top-.044,back);
  for(const s of [-1,1]){
   const x=mid+s*wide;
   B(.076,.436,back-near,leather,x,-.413,(back+near)/2);
   B(.089,.041,back-near,frame,x,-.188,(back+near)/2);
   B(.094,.025,1.03,trim,x,-.265,-.223);
   B(.125,.058,.423,black,x,-.343,-.109);
   rod([x,-.19,near],[mid+s*wide*.89,top,-.407],ice?.044:.034,black);
   rod([x,-.18,back],[mid+s*wide*.886,top,back-.09],.067,leather);
   rod([x,-.194,.39],[mid+s*wide*.91,top,.39],.044,black);
   rod([mid+s*wide*.90,top,-.419],[mid+s*wide*.90,top,back],.047,black);
   if(deer)rod([x,-.17,near],[x,-.017,near+.119],.019,trim);
  }
  cushion(mid*2,.379,.445);
  B(.213,.255,.77,black,mid,-.513,-.204);
  rod([mid,-.412,-.372],[mid,-.259,-.287],.014,steel);
  S(.04,1,1,1,trim,mid,-.25,-.282);
  if(ice){
   B(wide*1.95,.46,.087,black,mid,-.373,.815);
   for(const s of [-1,1])rod([mid+s*.67,-.241,.783],[mid+s*.274,.164,.794],.031,frame);
   for(let j=0;j<4;j++)B(1.45,.019,.058,frame,mid,-.143+j*.073,1.122+j*.118);
  }else{
   B(1.34,.144,.43,leather,mid,-.533,.968);
   B(1.354,.422,.144,leather,mid,-.308,1.176).rotation.x=.175;
   B(wide*1.91,.043,back-1.115,black,mid,-.162,(back+1.115)/2);
   for(let j=-5;j<=5;j++)B(.009,.351,.019,frame,mid+j*.103,-.302,1.109).rotation.x=.175;
   if(deer)for(let i=0;i<3;i++){
    B(.245,.169,.265,i===1?trim:frame,mid-.332+i*.342,-.059,1.472);
    B(.037,.176,.27,steel,mid-.332+i*.342,-.059,1.472);
   }
  }
 }
 const y=ice?-.273:deer?-.22:-.245;
 B(wide*1.97,.235,.24,race?black:leather,mid,y-.072,near);
 B(wide*1.956,.036,.248,frame,mid,y+.041,near);
 B(wide*1.958,.014,.022,trim,mid,y+.019,near+.127);
 if(!race&&!sleigh){
  B(.257,.114,.041,black,mid,y-.035,near+.122);
  for(let j=0;j<5;j++)B(.224,.008,.019,volga?steel:leather,mid,y-.012-j*.012,near+.146);
  for(const s of [-1,1])C(.026,.026,.043,trim,mid+s*.087,y-.123,near+.14,null,16).rotation.x=Math.PI/2;
  B(wide*1.7,.076,.858,frame,mid,y+.016,near-.515);
  if(volga)rod([mid,y+.038,-1.84],[mid,y+.094,-1.84],.01,steel);
 }
 const dz=near+.153,dy=y+.043;
 B(.464,.148,.081,black,0,dy,dz);
 B(.479,.02,.158,ginger?trim:black,0,dy+.078,dz-.01);
 const face=ckCvs(512,144),ctx=face.getContext('2d'),tex=ckTex(face);
 const display=P(new THREE.PlaneGeometry(.431,.122),new THREE.MeshBasicMaterial({map:tex}),0,dy,dz+.042);
 display.userData.keep=true;display.name=key+'Speed';
 const R=race?.139:volga?.179:.159;
 wheel.name=key+'Wheel';wheel.position.set(0,race?-.276:-.313,-.568);
 if(race||ice){
  for(const s of [-1,1]){
   tube([[s*.103,.086,0],[s*.153,.095,0],[s*.158,-.065,0],[s*.122,-.096,0],[s*.074,-.074,0]],.023,black,wheel);
   B(.098,.051,.035,frame,s*.092,-.022,0,wheel);
   for(let j=0;j<3;j++)S(.009,1,1,1,j===1?lamp:steel,s*(.061+j*.023),-.023,.021,wheel);
  }
  B(.173,.093,.036,black,0,-.032,0,wheel);
 }else{
  P(new THREE.TorusGeometry(R,volga?.012:.019,9,44),sleigh?trim:black,0,0,0,wheel);
  for(const s of [-1,1])rod([0,-.014,0],[s*R,.012,0],volga?.009:.016,volga?steel:frame,wheel);
  rod([0,-.024,0],[0,-R,0],.014,steel,wheel);
  B(.024,.043,.044,trim,0,R,0,wheel);
 }
 C(.042,.041,.04,frame,0,-.018,.014,wheel,24).rotation.x=Math.PI/2;
 C(.017,.017,.008,trim,0,-.018,.037,wheel,16).rotation.x=Math.PI/2;
 rod([0,-.32,near],[0,-.302,-.576],.037,black);
 if(mergeStyle){mergeStyle(shell);mergeStyle(wheel)}
 g.add(wheel);g.userData.wheel=wheel;
 let previous='',timer=0;
 g.userData.tick=function(dt){
  g.rotation.x=0;timer-=dt;if(timer>0)return;timer=1/18;
  const val=Math.round(Math.abs(speed)*spdK()),unit=spdK()<1?'MPH':'KM/H',mark=unit+val;
  if(mark===previous)return;previous=mark;
  ctx.fillStyle=volga?'#ede1c3':'#081019';ctx.fillRect(0,0,512,144);
  const ink=volga?'#2e221b':ginger?'#ffd992':green?'#63ffbb':ice?'#83ddff':'#f1f5fb';
  ctx.fillStyle=ink;ctx.textAlign='center';ctx.font='bold 74px sans-serif';ctx.fillText(String(val),256,100);
  ctx.font='bold 22px sans-serif';ctx.fillText(unit,256,132);
  for(const side of [-1,1])for(let j=0;j<13;j++){
   const q=j/12,a=q*4.5+.88;
   ctx.fillStyle=j>10?'#ed522f':ink;
   const x=256+side*165;
   if(volga||race)ctx.fillRect(x-65+q*124,46,6,j%3===0?32:16);
   else ctx.fillRect(x+Math.sin(a)*52,67+Math.cos(a)*52,5,8);
   if(j===0){
    const t=Math.min(1,Math.abs(speed)/(race?365:290));
    ctx.strokeStyle='#ff5836';ctx.lineWidth=6;ctx.beginPath();
    if(volga||race){ctx.moveTo(x-62+t*124,83);ctx.lineTo(x-62+t*124,31)}
    else{ctx.moveTo(x,68);ctx.lineTo(x+Math.sin(.88+t*4.5)*49,68+Math.cos(.88+t*4.5)*49)}
    ctx.stroke();
   }
  }
  tex.needsUpdate=true;
 };
 g.userData.tick(0);fxCkSets[key]=g;fxCk.add(g);
}
