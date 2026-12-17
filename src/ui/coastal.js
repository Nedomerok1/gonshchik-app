// A single crown geometry is shared by every palm along the promenade.
function palmCrown(){
 const geo=new THREE.BufferGeometry(),v=[];
 for(let j=0;j<11;j++){
  const t=j*2.4,s=Math.sin(t),c=Math.cos(t),r=j<6?1:.72;
  const p=(u,width)=>{
   const h=(j<6?1.8:2.35)*u-(j<6?2.25:1.5)*u*u;
   return [r*u*c-width*s,h,r*u*s+width*c];
  };
  for(let k=0;k<4;k++){
   const a=k/4,b=a+.25,w=.105*Math.sin(Math.PI*a),d=.105*Math.sin(Math.PI*b);
   v.push(...p(a,w),...p(b,d),...p(a,-w),...p(a,-w),...p(b,d),...p(b,-d));
  }
 }
 geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.computeVertexNormals();
 return geo;
}
function miami({i,group,box,lit,sign,rand,batch,low,shared}){
 const sand=0xb39360,foam=0x6cc7b9,ivory=0xb9a992,sea=0x006a79;
 box(-19,-.22,0,25,.2,60,sand);
 box(-78,-.24,0,94,.18,60,sea);box(-33,-.19,0,5,.13,60,0x219e9c);
 for(let j=0;j<14;j++)lit(-31-rand()*32,-.108,j*4.2-28,.13+rand()*.4,.025,2+rand()*5,foam);
 for(const side of [-1,1]){
  box(side*9.45,-.08,0,5.9,.21,60,0x967762);
  box(side*6.65,.045,0,.29,.18,60,ivory);
  lit(side*6.18,-.04,0,.11,.015,60,0xffdc91);
 }
 const palms=[];
 for(let j=0;j<4;j++){
  for(const side of [-1,1]){
   const z=-23+j*15+(side>0?2:0),h=6.5+rand()*3.3,x=side*9.5,lean=rand()*.14-.07;
   box(x,h/2,z,.34,h+.1,.38,0x583221,lean);
   box(x,.27,z,1.65,.5,1.65,0xa4725c);box(x,.56,z,1.54,.09,1.54,0x1a451a);
   const r=3.2+rand()*.8;
   palms.push([x-h*lean,h-.08,z,r,r*.67,r,j%2?0x196633:0x0a472e,0,rand()*6]);
  }
 }
 if(!shared.crown){
  shared.crown=palmCrown();shared.leaf=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
 }
 batch(group,shared.crown,shared.leaf,palms);
 // Ocean Drive. Continuous ribbon windows and projecting, stepped facades.
 const walls=[0xc77776,0x48a39d,0xbc9653,0x9174ae,0x88adb6,0xd18963];
 for(let j=0;j<2;j++){
  const z=j*30-15,wall=walls[(2*i+j)%6],floors=3+Math.floor(rand()*4),h=floors*3.1+3.4;
  box(24,h/2,z,18,h,26,wall);box(22,h+.9,z,13,1.8,16,wall);
  box(20,h+2,z,8,.6,8,ivory);
  for(let k=0;k<floors;k++){
   const y=4.9+k*3.1;
   box(14.94,y,z,.18,1.6,23,0x123b52);
   box(14.3,y-.97,z,1.8,.22,25,ivory);
   if(!low)for(let w=-10;w<=10;w+=4)box(14.78,y,z+w,.2,1.64,.22,ivory);
  }
  box(14.6,1.51,z,.89,3,18,0x103046);box(13.53,3.1,z,3.4,.51,20,wall);
  lit(11.8,3.26,z,.09,.1,20,0xffca79);
  for(const a of [-9,-5,5,9])box(12.5,1.5,z+a,.54,3,.54,ivory);
  box(14.3,h*.6,z+10,2.35,h*.97,2.64,ivory);
  for(const a of [-.62,0,.62])lit(13.08,h*.6,z+10+a,.12,h*.9,.16,j?0xff427d:0x35dfe0);
 }
 if(i%2===1){
  for(const x of [-7.7,7.7])box(x,4,0,.21,8,.21,0x285363);
  box(0,7.72,0,15.7,.32,.4,0x285363);
  sign(group,0,7.34,.26,12,3,'miami',g=>{
   g.fillStyle='#083d4e';g.fillRect(0,0,768,192);
   g.lineWidth=6;g.strokeStyle='#58f2d4';g.strokeRect(6,6,756,180);
   g.textAlign='center';g.font='italic 900 107px sans-serif';g.fillStyle='#ff91ab';g.fillText('M I A M I',384,110);
   g.font='bold 35px sans-serif';g.fillStyle='#fff6cf';g.fillText('O C E A N    D R I V E',384,160);
  });
 }
 // Beach umbrellas, reclining chairs and manned lookout towers.
 const hats=[];
 for(let j=0;j<5;j++){
  const z=j*12-24,x=-19-rand()*5;
  box(x,1.26,z,.11,2.52,.11,ivory);
  hats.push([x,2.55,z,2.4,1.1,2.4,[0xcd3029,0xb69f1a,0x138a8e][j%3]]);
  for(const dz of [-1,1])box(x-.65,.34,z+dz,2.4,.24,.9,ivory);
 }
 if(!shared.hat)shared.hat=new THREE.ConeGeometry(1,1,9);
 batch(group,shared.hat,shared.leaf,hats);
 for(const x of [-14,-17])for(const z of [-1.5,1.5])box(x,1,z,.22,2,.22,0x5d412a);
 box(-15.5,2,0,5,.3,5,ivory);box(-15.5,3,0,3,2,3.55,0x008291);
 box(-15.5,4.18,0,3.1,.98,3.65,0x153752);box(-15.5,4.8,0,4.8,.31,5,0xc43834);
 lit(-15.5,3,1.81,.33,1.25,.08,0xfffafa);lit(-15.5,3,1.81,1.22,.33,.08,0xfffafa);
 box(-48,1,-6,5.8,2,17,ivory);box(-48,3,-6,4,2,8,0x1a4557);box(-48,4.2,-6,4.2,.72,9,ivory);
}
