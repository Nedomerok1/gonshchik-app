const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const THREE=require('../three.min.js');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const section=(a,b)=>{
  const i=html.indexOf(a,html.indexOf('const TX={on:false,built:false}')),j=html.indexOf(b,i);
  assert.ok(i>=0&&j>i);
  return html.slice(i,j);
};
// Собираем настоящую сцену Three.js без WebGL. Холст нужен только для вывесок и карты.
const ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop(){}})},
  {get:(o,key)=>o[key]||(()=>{})});
const world={THREE,deviceMode:"computer",innerWidth:960,innerHeight:540,window:{},document:{createElement:()=>({getContext:()=>ctx})}};
vm.runInNewContext(section('const TX={on:false,built:false}', 'const PEDS=[];').replace('return {build,paint,configure,reset,tick,rate,','return {sites,wet,tracks,build,paint,configure,reset,tick,rate,')+
  section('const MS=1.0;', 'function matKey(')+
  html.match(/function laneP\(e,dir,s\).*$/m)[0]+
  section('function corners(x,z,th)', 'function crash(why)')+
  'buildScene();Object.assign(this,{TX,C,route,isFree,corners,cityWash})',world);
const {C,TX,isFree,route,corners}=world;

test('Pauberg keeps the taxi protocol and all 13 original stops',()=>{
  assert.equal(C.netCity,'144:214:13');
  const stops=[
    ['Магазин «Автозапчасти»',4,-493,-314.3],['Больница №3',38,-448.7,249],
    ['Ресторан «Арарат»',22,-493,489.7],['Университет',45,-362.3,-447.5],
    ['Школа №12',74,-282.7,52.5],['Городской музей',88,-172.7,-204],
    ['Кафе «Ромашка»',94,-129.5,205.7],['Спорт-бар «Гол»',157,225.7,-363],
    ['Центральный рынок',163,277.5,107.7],['Офис «Экспресс-Доставка»',167,277.5,489.7],
    ['Драмтеатр',187,496,-483.3],['Бизнес-центр «Кристалл»',196,496,-70.3],
    ['Театр кукол',211,537.3,249]
  ];
  for(const [name,e,x,z] of stops){
    const t=TX.lms.find(l=>l.name===name).T;
    assert.deepEqual([t.e,t.x,t.z],[e,x,z]);
  }
  assert.equal(TX.lms.length,15);
  for(const l of TX.lms){
    assert.ok(isFree(l.T.x,l.T.z),l.name);
    for(const n of [C.nodes[C.nid[1][6]],C.nodes[C.nid[16][16]]])
      assert.ok(route(n.x,n.z,l.T).len<4000,l.name);
  }
});

test('Pauberg is connected, has five bridges and clearance on both lanes of every road',()=>{
  const seen=new Set([0]),pairs=new Set();
  for(const id of seen)for(const k of C.nodes[id].adj){
    const e=C.edges[k];
    assert.ok(e.a===id||e.b===id);
    seen.add(e.a);seen.add(e.b);
  }
  assert.equal(seen.size,C.nodes.length);
  assert.equal(C.nodes.length,256);
  assert.equal(C.edges.filter(e=>e.bridge).length,5);
  assert.ok(C.edges.reduce((v,e)=>v+e.len,0)>35000);
  for(const e of C.edges){
    const key=e.a+','+e.b;
    assert.ok(!pairs.has(key));pairs.add(key);
    const a=C.nodes[e.a];
    for(const o of [-2.4,2.4])for(let t=0;t<=e.len;t+=4){
      const x=a.x+e.dx*t-e.dz*o,z=a.z+e.dz*t+e.dx*o;
      for(const [u,v] of corners(x,z,Math.atan2(-e.dx,-e.dz)))
        if(!isFree(u,v))assert.fail('blocked lane '+e.id+' at '+[u,v]);
    }
  }
});

test('Pauberg blocks slopes, open water and structures while keeping approaches open',()=>{
  const {west,east,north,south}=C.border;
  for(let z=-650;z<=650;z+=2){
    assert.ok(!isFree(west.at(z)-.01,z)&&!isFree(east.at(z)+.01,z));
    assert.ok(isFree(west.at(z)+1,z)&&isFree(east.at(z)-1,z));
  }
  for(let x=-710;x<=720;x+=2){
    assert.ok(!isFree(x,north.at(x)-.01)&&!isFree(x,south.at(x)+.01));
    if(x<C.xR0||x>C.xR1)assert.ok(isFree(x,north.at(x)+1)&&isFree(x,south.at(x)-1));
  }
  for(let z=-690;z<=696;z++)
    assert.equal(isFree(60,z),C.edges.some(e=>e.bridge&&Math.abs(C.nodes[e.a].z-z)<=8));
  for(const kind of ['stadium','wheel','square','tower','fuel','depot','yard','park','cottages','courts']){
    const lot=[...C.plots.values()].find(p=>p.kind===kind);
    assert.ok(lot,kind);
    for(const [a,b,c,d] of lot.solid)assert.ok(!isFree((a+b)/2,(c+d)/2),kind);
  }
  for(const mesh of TX.scene.children)if(mesh.geometry){
    const pos=mesh.geometry.attributes.position;
    assert.ok(pos.array.every(Number.isFinite));
  }
});

test('Passing a pedestrian at speed does not change their sidewalk path',()=>{
  const pm=new THREE.Object3D();
  const p={pm,e:0,s:30,o:6.3,sg:1,dir:1,sp:1.2,wait:0};
  const S={x:24,z:3,v:20};
  const tick=vm.runInNewContext(section('function pedsTick(dt)','/* ---------- карта (2D)')+';pedsTick',
    {C:{nodes:[{x:0,z:0}],edges:[{a:0,dx:1,dz:0,len:80}]},PEDS:[p],S,RW:5,H:8,walk(){}});
  for(let i=0;i<60;i++){
    S.x+=S.v/60;
    tick(1/60);
    assert.equal(pm.position.z,6.3);
    assert.equal(p.cz,6.3);
  }
  assert.ok(Math.abs(pm.position.x-31.2)<1e-8);
});

test('Taxi traffic clones roll independently about the wheel center in either direction',()=>{
  const api=vm.runInNewContext(section('function matKey(', '// v272:')+
    section('function mergeTrafficCar(', 'function trafficTemplates(')+
    '({mergeTrafficCar,rollTraffic})',{THREE,V3:THREE.Vector3,PI:Math.PI});
  const src=new THREE.Group(),axle=new THREE.Group(),s=new THREE.Group();
  axle.position.set(-1,.4,1.5);src.add(axle);axle.add(s);
  const mesh=()=>new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2),new THREE.MeshBasicMaterial());
  s.add(mesh());src.add(mesh());src.userData.wheels=[{s,r:.4}];
  const template=api.mergeTrafficCar(src),car=template.clone();
  const wheel=m=>m.children.find(o=>o.userData.rollRadius);
  api.rollTraffic(car,0,-.4,0);
  assert.equal(wheel(car).rotation.x,-1);
  assert.ok(wheel(car).position.equals(axle.position));
  assert.ok(wheel(template).rotation.x===0);
  assert.ok(car.children[0].rotation.x===0);
  api.rollTraffic(car,0,0,0);
  assert.equal(wheel(car).rotation.x,-1);
  api.rollTraffic(car,.4,0,Math.PI/2);
  assert.equal(wheel(car).rotation.x,0);
});

test('Taxi navigation stays on road centrelines between the two curb offsets',()=>{
 const e=C.edges[0],a=C.nodes[e.a];
 const x=a.x+e.dx*10-e.dz*2,z=a.z+e.dz*10+e.dx*2;
 for(const dest of [e,C.edges.at(-1)]){
  const b=C.nodes[dest.a],s=dest.len/2;
  const t={e:dest.id,s,x:b.x+dest.dx*s+dest.dz*3,z:b.z+dest.dz*s-dest.dx*3};
  const {pts}=route(x,z,t);
  assert.deepEqual([...pts[0]],[x,z]);
  assert.deepEqual([...pts.at(-1)],[t.x,t.z]);
  assert.deepEqual([...pts[1]],[a.x+e.dx*10,a.z+e.dz*10]);
  assert.deepEqual([...pts.at(-2)],[b.x+dest.dx*s,b.z+dest.dz*s]);
  for(let i=2;i<pts.length-1;i++){
   const [u,v]=pts[i-1],[w,h]=pts[i];
   assert.ok(C.edges.some(edge=>{
    const A=C.nodes[edge.a],B=C.nodes[edge.b];
    return [[u,v],[w,h]].every(([x,z])=>(x-A.x)*(x-B.x)<=0&&(z-A.z)*(z-B.z)<=0);
   }));
  }
 }
});

test('Mini-map arrow follows the first visible exit even if the road doubles back',()=>{
 const exit=vm.runInNewContext(section('function routeExit(', 'function target()')+'routeExit');
 assert.equal(exit([[0,0],[3,0],[3,4]],0,0,6),null);
 assert.equal(exit([[10,10],[10,10],[13,10],[13,20],[0,10]],10,10,5),Math.atan2(4,3));
});
test('Wash bays have clear approaches on either side of the river and are reachable by road',()=>{
 const {sites}=world.cityWash;
 assert.equal(sites.length,4);
 assert.equal(new Set(sites.map(p=>Math.sign(p.x)+','+Math.sign(p.z))).size,4);
 for (const p of sites) {
  assert(C.edges[p.e]&&!C.edges[p.e].bridge);
  for(let i=-8;i<=8;i+=2)for(let j=0;j<=15;j++)
    assert(isFree(p.x+i,p.z-Math.sign(p.z)*j,1));
  for(const other of sites)if(other!==p) {
   const r=route(other.x,other.z,p);
   assert(Number.isFinite(r.len)&&r.len>0);
   assert.equal(r.pts.at(-1)[0],p.x);
   assert.equal(r.pts.at(-1)[1],p.z);
  }
 }
});
test('Pauberg puddles and forest tracks soil the car faster than dry asphalt',()=>{
 const {wet,tracks,rate}=world.cityWash;
 assert(wet.length>0&&tracks.length>0);
 for(const p of wet)assert.equal(rate(p.x,p.z),5);
 for(const e of tracks){
  const a=C.nodes[e.a];
  assert.equal(rate(a.x+e.dx*e.len*.5,a.z+e.dz*e.len*.5),1.2);
 }
 const n=C.nodes[0];assert.equal(rate(n.x,n.z),0);
});
