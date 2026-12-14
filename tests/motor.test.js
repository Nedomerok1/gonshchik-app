const test=require('node:test'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
const events=[],param={setTargetAtTime(n){assert.ok(Number.isFinite(n)&&n>0)}};
const {motorTone,motorVoice}=require('node:vm').runInNewContext(html.slice(html.indexOf('const motorFamilies='),html.indexOf('function engRpm(dt)'))+'({motorTone,motorVoice})',{
 engineOsc:{frequency:param},engineHarmonics:[{o:{frequency:param}}],engineFilter:{frequency:param},window:{},engineGain:{},sfxEnabled:true,
 tone:(...a)=>events.push(a),noiseHit:(...a)=>events.push(a)});
test('Different voices, shifts, boost release and exhaust once per lift',()=>{
 const v={id:'supra'};
 assert.equal(new Set(['mustang','r8','supra','rx7','sport'].map(id=>motorVoice({id}).pulse)).size,5);
 motorTone(v,6000,true,1,1);
 motorTone(v,6000,true,2,1.05);
 motorTone(v,6000,false,2,1.1);
 motorTone(v,6000,false,2,1.2);
 assert.equal(events.length,4);
 assert.equal(events.filter(e=>e[1]==='bandpass').length,1);
 assert.equal(motorVoice({id:'mustang'}).turbo,false);
});

test('Race audio receives the active car before the physics step',()=>{
 const start=html.indexOf('if(running){',html.indexOf('function animate(now)'));
 const frame=html.slice(start,html.indexOf('const layout=driveLayout(activeSpec)',start));
 const param={setTargetAtTime(){}},car={id:'supra'};
 let played;
 require('node:vm').runInNewContext(frame+'}',{
  running:true,deviceMode:'phone',equippedCar:car.id,allVehicleVariants:[car],
  audioCtx:{state:'running',currentTime:0},engRpm:()=>1800,eg_gear:1,
  window:{engineLevel:{gain:param}},speed:10,gas:true,brake:false,dt:.016,
  motorTone:v=>played=v,roadGain:{gain:param},brakeGain:{gain:param},
  roadFilter:{frequency:param},brakeFilter:{frequency:param,Q:{}}
 });
 assert.equal(played,car);
});

test('Each catalog vehicle has a distinct engine profile; tuning shapes tone, not ownership',()=>{
 const vm=require('node:vm');
 function object(name,end){
  const a=html.indexOf(name)+name.length;
  return vm.runInNewContext('('+html.slice(a,html.indexOf(end,a))+')');
 }
 const ids=[...Object.keys(object('const CAR_SPEC=',';\n{const G=')),...Object.keys(object('const IT_SPEC=',';\n'))];
 const signatures=new Set();
 for(const id of ids){
  const m=motorVoice({id}),tuned=motorVoice({id},3);
  assert.equal(m.id,id);assert.ok(m.red>m.idle&&m.idle>0&&m.pulse>0,id);
  assert.ok(tuned.bright>m.bright&&tuned.bass>m.bass);
  signatures.add([m.pulse,m.bright,m.bass,m.idle,m.red].join('/'));
 }
 assert.equal(signatures.size,ids.length);
});
test('Electric and jet sounds have no mechanical upshift or exhaust pops',()=>{
 for(const id of ['fx_ufo','ny_sleigh','rc_jet']){
  const count=events.length;
  motorTone({id},6300,true,1,10);
  motorTone({id},6500,true,2,11);
  motorTone({id},6450,false,2,12);
  assert.equal(events.length,count,id);
 }
});
