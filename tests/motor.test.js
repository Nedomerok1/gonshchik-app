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
