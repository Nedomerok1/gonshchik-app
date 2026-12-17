// Distances and lateral lane coordinates stay in the road's local frame.
// Project only at draw time so the collision step always sees the real lane gap.
function serpentineX(z,metres){
 const s=5-z,phase=metres*.022;
 return 17*(Math.sin(phase+s*.022)-Math.sin(phase)-Math.cos(phase)*s*.022/(1+s*s/4900));
}
function mountainSection({i,group,box,lit,fir,rand,low}){
 const stone=[0x4c4d53,0x5a5453,0x313740,0x646056,0x595d67];
 const cone=new THREE.ConeGeometry(1,1,6);
 function peak(x,y,z,r,h,color){
  const o=new THREE.Mesh(cone,new THREE.MeshLambertMaterial({color,flatShading:true}));
  o.scale.set(r,h,r);o.position.set(x,y,z);group.add(o);
 }
 for(let j=0;j<5;j++){
  const z=j*12-24;
  box(36,3+rand()*4,z,18,18+rand()*12,14,stone[(j+i)%5],rand()*.34-.16);
  box(30,2,z,7,10+rand()*8,15,stone[(j+i+2)%5],-.26);
  fir(22+rand()*4,z,7+rand()*5);
  if(!low)fir(23+rand()*4,z+5,8+rand()*7);
  fir(-29-rand()*7,z,6+rand()*7);
 }
 for(const side of [-1,1]){
  const x=side*(61+rand()*22),z=-18+rand()*36,h=35+rand()*48,r=34+rand()*11;
  peak(x,h*.5-11,z,r,h,stone[i%5]);peak(x,h*.89-10.8,z,r*.23,h*.22,0xd1dfed);
 }
 if(i===1||i===4){
  // A pair of stone avalanche galleries.
  box(0,8.8,0,22,1.7,13,0x3a424b);box(0,9.9,0,22,.6,13,0x2d4931);
  for(const side of [-1,1])for(const z of [-5,0,5]){
   box(side*9,4,z,1.3,8.2,1,0x5c6268);
   lit(side*9,1.34,z+.54,1.25,.44,.04,0xffad39);
   lit(side*3.7,7.89,z,.6,.16,1.5,0xffdc98);
  }
 }
}
function createPass(world){
 let travelled=0;
 const ribbons=[];
 function band(a,b,y,color,lit=false){
  const geo=new THREE.PlaneGeometry(b-a,270,1,135);
  geo.rotateX(-Math.PI/2);geo.translate((a+b)/2,y,-90);
  const m=new THREE.Mesh(geo,lit?new THREE.MeshBasicMaterial({color}):new THREE.MeshLambertMaterial({color}));
  m.receiveShadow=!lit;m.frustumCulled=false;world.root.add(m);
  ribbons.push({pos:geo.attributes.position,a,b});
 }
 band(-45,48,-.35,0x263c21);band(-7.35,7.35,-.055,0x171e27);
 for(const side of [-1,1]){
  band(side*6.35-.078,side*6.35+.078,-.027,0xffd487,true);
  band(side*7.1-.13,side*7.1+.13,.63,0x69707d);
 }
 const upright=new THREE.InstancedMesh(new THREE.BoxGeometry(.21,1.1,.19),new THREE.MeshLambertMaterial({color:0x555966}),108);
 const eyes=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,.2,.21),new THREE.MeshBasicMaterial({color:0xffbc49}),108);
 const dashes=new THREE.InstancedMesh(new THREE.BoxGeometry(.13,.02,3.8),new THREE.MeshBasicMaterial({color:0xfff8e7}),54);
 const boards=new THREE.InstancedMesh(new THREE.BoxGeometry(1.5,1.5,.09),new THREE.MeshLambertMaterial({color:0xeee2d3}),9);
 const chevrons=new THREE.InstancedMesh(new THREE.BoxGeometry(.98,.31,.14),new THREE.MeshBasicMaterial({color:0xe44320}),18);
 const parts=[upright,eyes,dashes,boards,chevrons];
 for(const m of parts){m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);world.root.add(m)}
 const helper=new THREE.Object3D(),offset=z=>serpentineX(z,travelled);
 const angle=z=>Math.atan2(offset(z+.5)-offset(z-.5),1);
 function point(m,i,x,y,z,ry=0,rz=0){
  helper.position.set(x,y,z);helper.rotation.set(0,ry,rz,'YXZ');helper.updateMatrix();m.setMatrixAt(i,helper.matrix)
 }
 function update(move){
  travelled+=move;
  for(let j=0;j<136;j++){
   const x=offset(ribbons[0].pos.getZ(2*j));
   for(const b of ribbons){b.pos.setX(2*j,x+b.a);b.pos.setX(2*j+1,x+b.b)}
  }
  for(const b of ribbons)b.pos.needsUpdate=true;
  for(const p of world.parts){
   p.position.x=offset(p.position.z);p.rotation.y=angle(p.position.z);
  }
  for(let i=0;i<54;i++){
   const z=40+(travelled%5)-i*5,x=offset(z),a=angle(z);
   for(let j=0;j<2;j++){
    const sign=j?1:-1;
    point(upright,i*2+j,x+7.1*sign,.26,z);
    point(eyes,i*2+j,x+7.1*sign,.91,z);
    if(i%2===0)point(dashes,i+j,x+sign*2.15,-.032,z,a);
   }
  }
  for(let i=0;i<9;i++){
   const z=18+(travelled%30)-i*30;
   const side=Math.sin((travelled+5-z)*.022)>0?1:-1,x=offset(z)+7.85*side;
   point(boards,i,x,1.65,z);
   for(let j=0;j<2;j++)point(chevrons,i*2+j,x,1.65+(j?.32:-.32),z+.08,0,(j?1:-1)*side*.78);
  }
  for(const m of parts)m.instanceMatrix.needsUpdate=true;
 }
 function project(draw,lists){
  const changed=[];
  try{
   for(const list of lists)for(const o of list){
    if(!o.visible||o.parent!==scene)continue;
    const z=o.position.z;changed.push([o,o.position.x,o.rotation.y]);
    o.position.x+=offset(z);if(list===traffic)o.rotation.y+=angle(z)
   }
   return draw()
  }finally{
   for(const [o,x,yaw] of changed){o.position.x=x;o.rotation.y=yaw}
  }
 }
 update(0);
 return {update,project,offset};
}
