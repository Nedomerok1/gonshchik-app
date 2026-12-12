const test=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm');
const html=require('node:fs').readFileSync('index.html','utf8');
const src=html.split('<script id="gonshchikArenaLib">')[1].split('</script>')[0];
const P=vm.runInNewContext(src+';GonshchikArena');
const rim=P.A.R-P.A.CAR_R;
const car=(id,x=0,z=-rim+.02,yaw=0)=>P.makeCar(P.carStats(200,40,id),{x,z,yaw});

test('Arena weights match the garage, including Italian and updated specifications',()=>{
 const garage=vm.runInNewContext('('+html.split('const CAR_SPEC=')[1].split(';\n{const G=')[0]+')');
 const italy=vm.runInNewContext('('+html.split('const IT_SPEC=')[1].split(';\n')[0]+')');
 vm.runInNewContext(html.match(/try\{CAR_SPEC\.porsche911=.*$/m)[0],{CAR_SPEC:garage});
 for(const [id,spec] of Object.entries(italy))garage[id]=[0,0,spec.kg];
 for(const [id,spec] of Object.entries(garage)){
  const kg=Array.isArray(spec[2])?spec[2][0]:spec[2];
  assert.equal(car(id).mass,Math.min(12000,Math.max(500,kg)),id);
 }
 assert.equal(car('unknown').mass,1400);
});

test('Full throttle does not cancel the rebound. Glancing hits retain lateral travel',()=>{
 for(const fps of [20,30,60,120]){
  const travel=id=>{
   const c=car(id);c.v=16;
   for(let i=0;i<Math.round(fps/3);i++)P.step(c,{t:1},1/fps,[]);
   return c.z+rim;
  };
  assert.ok(travel('uk_mini')>travel('mustang') && travel('mustang')>travel('landcruiser'));
  assert.ok(travel('landcruiser')>1);
  const side=car('sport',0,-rim+.01,1.1);side.v=16;
  P.step(side,{t:1},1/fps,[]);
  const v=P.vel(side);
  assert.ok(v.z>0 && v.x < -12 && Math.hypot(v.x,v.z)<16);
 }
});

test('Can steer away from rest at the rim. Repeated contacts stay inside',()=>{
 const c=car('sport',0,-rim);
 for(let i=0;i<600;i++){
  P.step(c,{t:1,s:i<120?-1:0},1/60,[]);
  assert.ok(Math.hypot(c.x,c.z)<=rim+1e-8 && !P.insane(c));
  if(i===119)assert.ok(c.z+rim>1);
 }
 P.respawn(c,P.A.SPAWNS[0]);
 assert.equal(c.contact+c.rebound,0);
});

test('Static obstacles repel incoming cars and leave departing ones free',()=>{
 const rocks=[{x:0,z:35,r:2,top:3}];
 for(const speed of [-6,12]){
  const c=car('sport',0,38.1);c.v=speed;
  P.step(c,{t:0},1/60,rocks);
  assert.ok(c.z>=38.25 && P.vel(c).z>0);
  if(speed<0)assert.ok(P.vel(c).z>5.9);
 }
 const c=car('sport',22,0,Math.PI/2);c.v=14;
 for(let i=0;i<18;i++)P.step(c,{t:1},1/60,[]);
 assert.ok(P.vel(c).x>0 && c.x>19);
});

test('Network and simultaneous contacts give the same kick. A shove cannot cross the rim',()=>{
 const a=car('trx',0,32), b=car('uk_mini',0,29.6);a.v=12;
 const local={...b}, remote={x:a.x,z:a.z,y:a.y,vx:0,vz:-12,mass:a.mass};
 P.collide(a,b,true);P.collide(local,remote,false);
 assert.ok(Math.abs(b.v-local.v)<1e-8 && b.v>a.v);
 assert.equal(remote.z,32);
 assert.ok(Math.abs(a.mass*a.v+b.mass*b.v-12*a.mass)<1e-6);
 const pinned=car('sport');
 P.collide(pinned,{x:0,z:pinned.z+2,y:pinned.y,vx:0,vz:-12,mass:2600},false);
 assert.ok(pinned.z>=-rim && P.vel(pinned).z>0);
});

test('A heavy shove at the foot of the terrace cannot bury a light car',()=>{
 const c=car('uk_mini',19.55,0,Math.PI/2);
 P.collide(c,{x:20.3,z:0,y:0,vx:-14,vz:0,mass:12000},false);
 assert.equal(P.insane(c),null);
 assert.ok(P.vel(c).x>0);
});
