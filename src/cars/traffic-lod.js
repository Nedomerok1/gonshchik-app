// Non-player vehicles only. Build the far mesh once per model, in vehicle coordinates.
// Keep lamps, indicators, collision bounds and the cheap shadow outside the switch.
const installTrafficLOD=(()=>{
 const templates=new Map();
 const material=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 function* simplify(root){
  const parts=[];
  let count=0;
  root.traverseVisible(o=>{
   if(!o.isMesh||o.userData.shadowProxy||!o.geometry?.attributes.position)return;
   const g=o.geometry;
   parts.push(o);count+=(g.index||g.attributes.position).count/3
  });
  if(count<1500)return null;
  root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert(),v=new THREE.Vector3();
  // Snapshot before wheels spin, the vehicle moves or extra lights are fitted.
  const snapshot=parts.map(o=>({geometry:o.geometry,material:o.material,
   transform:new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld)}));
  yield;
  // Vertices in a common cell share one point, even across material seams.
  const cells=new Map(),points=[],faces=[],colors=[],seen=new Set();
  const resolution=count>30000?6:7;
  let batch=0;
  for(const o of snapshot){
   if(++batch%8===0)yield;
   const g=o.geometry,p=g.attributes.position,idx=g.index;
   const ids=new Int32Array(p.count);
   const m=o.transform;
   for(let i=0;i<p.count;i++){
    if(i&&i%1024===0)yield;
    v.fromBufferAttribute(p,i).applyMatrix4(m);
    const cell=(Math.round(v.x*resolution)*2048+Math.round(v.y*resolution))*2048+Math.round(v.z*resolution);
    let id=cells.get(cell);
    if(id===undefined){
     id=points.length;cells.set(cell,id);points.push({x:0,y:0,z:0,n:0})
    }
    const q=points[id];q.x+=v.x;q.y+=v.y;q.z+=v.z;q.n++;ids[i]=id
   }
   function* group(start,end,mat){
    if(!mat?.color||mat.visible===false||mat.opacity<.12)return;
    for(let i=start;i+2<end;i+=3){
     if(i>start&&(i-start)%3072===0)yield;
     const a=ids[idx?idx.getX(i):i],b=ids[idx?idx.getX(i+1):i+1],c=ids[idx?idx.getX(i+2):i+2];
     if(a===b||a===c||b===c)continue;
     const lo=Math.min(a,b,c),hi=Math.max(a,b,c);
     const key=(lo*65536+(a+b+c-lo-hi))*65536+hi;
     if(seen.has(key))continue;
     seen.add(key);faces.push(a,b,c);colors.push(mat.color)
    }
   }
   if(Array.isArray(o.material)){
    for(const r of g.groups)yield* group(r.start,r.start+r.count,o.material[r.materialIndex])
   }else yield* group(0,(idx||p).count,o.material)
  }
  if(faces.length<96||faces.length>count*1.5)return null;
  const pos=new Float32Array(faces.length*3),rgb=new Float32Array(pos.length);
  for(let i=0;i<faces.length;i++){
   if(i&&i%2048===0)yield;
   const q=points[faces[i]],k=i*3;
   pos[k]=q.x/q.n;pos[k+1]=q.y/q.n;pos[k+2]=q.z/q.n;
   colors[Math.floor(i/3)].toArray(rgb,k)
  }
  yield;
  const result=new THREE.BufferGeometry();
  result.setAttribute('position',new THREE.BufferAttribute(pos,3));
  result.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  result.computeVertexNormals();result.computeBoundingSphere();
  return Number.isFinite(result.boundingSphere.radius)?result:null
 }
 // One budget across the entire fleet, including a burst of city spawns.
 const queue=[],pending=new Map();
 function schedule(){
  if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:60});
  else setTimeout(()=>run(null),8)
 }
 function run(deadline){
  const until=performance.now()+2;
  do{
   const job=queue[0];
   let step;
   try{step=job.work.next()}
   catch(error){
    // A malformed model must not stall the queue or hide the original car.
    console.warn('Traffic detail disabled for',job.key,error);
    step={done:true,value:null}
   }
   if(step.done){
    templates.set(job.key,step.value);
    pending.delete(job.key);queue.shift();
    job.resolve(step.value)
   }
  }while(queue.length&&performance.now()<until&&(!deadline||deadline.didTimeout||deadline.timeRemaining()>.5));
  if(queue.length)schedule()
 }
 function attach(root,children,geometry){
  if(!geometry||root.children.some(c=>c.isLOD)||children.some(c=>c.parent!==root))return;
  const near=new THREE.Group(),far=new THREE.Mesh(geometry,material),lod=new THREE.LOD();
  lod.name='trafficDetail';near.name='trafficNear';far.name='trafficFar';
  near.add(...children);far.visible=false;
  lod.addLevel(near,0);lod.addLevel(far,60);root.add(lod)
 }
 return function installTrafficLOD(root,key){
  if(!key||root.children.some(c=>c.isLOD))return;
  if(templates.has(key)){
   const geometry=templates.get(key);
   if(geometry)attach(root,root.children.slice(),geometry);
   return
  }
  if(!pending.has(key)){
   const work=simplify(root),first=work.next();
   if(first.done){templates.set(key,first.value);return}
   pending.set(key,new Promise(resolve=>queue.push({key,work,resolve})));
   if(queue.length===1)schedule()
  }
  const children=root.children.slice();
  return pending.get(key).then(geometry=>attach(root,children,geometry))
 }
})();
