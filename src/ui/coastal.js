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

// Sand-coloured stone, blue glass, terraced towers and an elevated metro.
function dubai({i,group,box,lit,sign,rand,batch,low,shared}){
 const sand=0x947044,stone=0xa78c66,gold=0x9c6417,bronze=0x744524;
 const glass=[0x163745,0x2f525c,0x1b3453,0x285759,0x243952];
 const crowns=[];
 for(const side of [-1,1]){
  box(side*24,-.21,0,35,.2,60,sand);
  box(side*9.5,-.04,0,6,.14,60,stone);
  box(side*6.76,.28,0,.44,.66,60,bronze);
  lit(side*6.74,.59,0,.48,.08,60,0xffc958);
  lit(side*6.2,-.04,0,.11,.01,60,0xffd07c);
  for(let j=0;j<4;j++){
   const z=15*j-22,h=4.3+rand()*2;
   box(side*9.5,h/2,z,.32,h,.31,0x4a2b14);
   box(side*9.5,.29,z,1.7,.59,1.7,bronze);
   crowns.push([side*9.5,h,z,2.72,1.95,2.72,0x35431b,0,rand()*6]);
  }
  for(let j=0;j<2;j++){
   const z=j*30-15;
   const h=25+Math.floor(39*rand()),x=side*(side===1?25:31);
   const c=glass[(i+j+(side>0?2:0))%5],steps=i===2&&j===0?6:2;
   for(let k=0;k<steps;k++){
    const w=16-k*2.4,y=k*h*.45,ht=k===0?h*.69:h*.45;
    box(x,y+ht/2,z,w,ht,w+2,c);
    box(x,y+ht,z,w+.6,.78,w+2.6,stone);
    for(const dir of [-1,1]){
     for(const edge of [-1,1])box(x+dir*(w*.5-.12),y+ht/2,z+edge*(w*.5+.9),.5,ht,.8,bronze);
     lit(x+dir*(w*.5+.16),y+ht/2,z,.12,ht,.39,0xffc762);
    }
    for(let f=2;f<ht;f+=low?4.8:2.9)
     box(x,y+f,z,w+.75,.18,w+2.36,0x536579);
   }
   box(x,steps*h*.45+4,z,.31,8,.31,stone);lit(x,steps*h*.45+8,z,.44,.55,.44,0xfc603f);
   box(side*53,23,z+8,18,46+rand()*32,18,c);
  }
 }
 if(!shared.crown){
  shared.crown=palmCrown();shared.leaf=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
 }
 batch(group,shared.crown,shared.leaf,crowns);
 box(-14,7,0,4.8,1.1,60,stone);
 for(const z of [-20,0,20]){
  box(-14,3.25,z,1.2,6.5,1.54,stone);box(-14,6.3,z,3.8,1.1,2.25,stone);
 }
 for(const x of [-14.9,-13.1])box(x,7.6,0,.16,.12,60,bronze);
 if(i===1||i===4)for(const z of [-19,0,19]){
  box(-14,9.22,z,3.6,3.14,18.72,0x919487);
  box(-14,9.62,z,3.69,1.55,18.76,0x092339);
  box(-14,8.44,z,3.72,.46,18.78,0x005880);
  for(const x of [-15.3,-12.7])lit(x,8.31,z+9.42,.57,.43,.12,0xffefd1);
 }
 if(i===1||i===4){
  for(const side of [-1,1]){
   box(side*8.1,6.2,0,1.72,12.4,2,gold);
   for(const dx of [-.6,.6])lit(side*8.1+dx,6.2,1.02,.12,12.4,.1,0xffc452);
  }
  box(0,11.88,0,17.9,1.9,2.2,gold);
  lit(0,12.72,1.13,17.9,.12,.08,0xffdc7c);
  for(const dz of [-.68,.68])lit(0,10.84,dz,14.42,.14,.14,0xffecad);
  sign(group,0,8.55,.31,10,2.5,'Dubai',g=>{
   g.fillStyle='#043772';g.fillRect(0,0,768,192);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(6,6,756,180);
   g.textAlign='center';g.fillStyle='#ffdc86';g.font='bold 74px sans-serif';g.fillText('دبي',384,78);
   g.fillStyle='#fff';g.font='bold 65px sans-serif';g.fillText('↑   D U B A I   ↑',384,164);
  });
  for(const x of [-3.9,3.9])box(x,10.55,0,.15,1.6,.19,bronze);
 }
}
