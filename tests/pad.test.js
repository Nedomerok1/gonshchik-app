const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const s=fs.readFileSync('index.html','utf8');
const start=s.indexOf('const ids={drive:'),end=s.indexOf(' function apply(){',start);
const env={innerWidth:844,innerHeight:390,localStorage:{getItem(){return env.data}}};
const {ids,initial,load,padBox,overlaps,key}=vm.runInNewContext(s.slice(start,end)+';({ids,initial,load,padBox,overlaps,key})',env);
test('Touch controls fit inset portrait and landscape bounds without overlap',()=>{
 for(const [w,h] of [[292,390],[356,510],[592,168],[748,201],[986,430]]){
  const b={x:37,y:145,w,h};
  for(const mode of Object.keys(ids)){
   const layout=initial(mode,b);
   assert.equal(overlaps(mode,layout,b),false,JSON.stringify(layout));
   for(const id of ids[mode]){
    const r=padBox(id,layout[id],b);
    assert.ok(r.x>=37&&r.x+r.w<=37+w&&r.y>=145&&r.y+r.h<=145+h);
   }
   env.data=JSON.stringify(layout);
   assert.ok(load(mode));
   for(const p of Object.values(layout))p.x=p.y=0;
   assert.ok(overlaps(mode,layout,b));
  }
 }
});
test('Layouts are separate and invalid data falls back safely',()=>{
 const k=key('drive');assert.notEqual(k,key('taxi'));env.innerWidth=320;
 assert.notEqual(k,key('drive'));
 for(const data of ['not json','{}','null','{"stick":{"x":99}}']){
  env.data=data;assert.equal(load('drive'),null)
 }
});
