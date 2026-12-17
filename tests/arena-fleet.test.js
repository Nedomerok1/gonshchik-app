const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/multiplayer/arena-fleet.js','utf8');
const {arenaLayout,applyArenaFleet,arenaContact,arenaCarShape}=vm.runInNewContext(source+';({arenaLayout,applyArenaFleet,arenaContact,arenaCarShape})');
const html=fs.readFileSync('index.html','utf8');
const local=vm.runInNewContext(html.match(/const rows=layout\|\|(\[\[-35\.4,.*?\]\]);/)[1]);
const layout=Array.from(local,([x,z,r])=>r?[x,z,1]:[x,z]);
const msg=(amount=0)=>({raceId:'one',arenaRows:layout,crush:Array(14).fill(amount)});
const cars=()=>layout.map(([x,z,sw])=>({x,z,sw,m:{scale:{},rotation:{}},h:1.35,h0:1.35,crushed:0,scored:0}));
test('Arena layout matches offline rows and rejects corrupt or legacy layouts',()=>{
 assert.ok(html.includes(source));assert.equal(local.length,14);
 assert.equal(JSON.stringify(arenaLayout(msg())),JSON.stringify(local));
 for(const m of [{},{...msg(),arenaRows:layout.slice(1)},msg(-1),msg(1001),msg(1.1),{...msg(),arenaRows:layout.map(()=>[1,NaN])}])assert.equal(arenaLayout(m),null)
});
test('Earlier packets cannot repair cars. Rejoin and spectators never trigger local sounds',()=>{
 const m=msg(700),a=cars(),session={id:'one',fleet:true,driver:{x:a[0].x,z:a[0].z,y:1.35,st:{crush:1}}};
 assert.equal(applyArenaFleet(session,a,{...m,raceId:'other'}),false);
 assert.equal(applyArenaFleet(session,a,{...m,crush:[900]}),false);
 assert.equal(applyArenaFleet(session,a,m,true),true);assert.equal(session.crushSound,undefined);
 assert.equal(a[0].h,1.35*(1-.62*.7));assert.equal(a[0].m.scale.y,a[0].h/1.35);
 applyArenaFleet(session,a,msg(100));assert.equal(a[0].crushed,.7);
 const watcher={...session,spec:true};applyArenaFleet(watcher,cars(),m);assert.equal(watcher.crushSound,undefined);
 const fresh=cars();applyArenaFleet(session,fresh,m);assert.equal(session.crushSound,true);
 session.crushSound=false;applyArenaFleet(session,fresh,msg(900));assert.equal(session.crushSound,false)
});
test('Rotated row and ordinary row use their own local axes and matching surface height',()=>{
 for(const k of cars()){
  const c={x:k.x+2.2,z:k.z,y:1.35};assert.equal(arenaContact(c,k),!!k.sw);
  c.x=k.x;c.z+=2.2;assert.equal(arenaContact(c,k),!k.sw);
  k.crushed=1;arenaCarShape(k);assert.equal(k.h,.38*1.35)
 }
});
