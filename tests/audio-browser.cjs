// Render the actual Web Audio signal chain offline. No microphone or remote requests.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
function section(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a);
 assert.ok(a>=0&&b>a,start);return html.slice(a,b);
}
const code=`async (id,level)=>{
 const audioCtx=new OfflineAudioContext(1,48000,24000),engineGain=audioCtx.createGain(),sfxGain=engineGain,sfxEnabled=true;
 engineGain.connect(audioCtx.destination);
 const equippedCar=id,activeLevel=()=>level,engineHarmonics=[];
 let engineOsc,engineFilter,noiseBuf,eg_shiftT,eg_gear,eg_rpm,gas,brake,roadGain,brakeGain;
 ${section(" engineOsc=audioCtx.createOscillator();"," const makeNoise=")}
 ${section("function mkNoise()", "\n")}
 ${section("let __vc=[]","function uiSound()")}
 ${section("const motorFamilies=","function engRpm(dt)")}
 ${section("let ignitionBus=","function crashSound(reason)")}
 ${section("function stopEngineSound(","function refreshMapPicker(")}
 startSound();
 const m=motorVoice({id},level);
 eg.gain.setTargetAtTime(.12,0,.04);
 for(let n=0;n<65;n++){
   const r=n/64;motorTone({id},m.idle+(m.red-m.idle)*r,n<60,n>30?2:1,r*1.25);
 }
 const end=audioCtx.suspend(1.3);
 const rendered=audioCtx.startRendering();
 await end;stopEngineSound();await audioCtx.resume();
 const samples=(await rendered).getChannelData(0);
 let peak=0,rms=0,tail=0;
 for(let i=0;i<samples.length;i++){
  peak=Math.max(peak,Math.abs(samples[i]));rms+=samples[i]**2;
  if(i>47000)tail=Math.max(tail,Math.abs(samples[i]));
 }
 return {peak,rms:Math.sqrt(rms/samples.length),tail};
}`;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
 try{
  const page=await browser.newPage();
  const ids=require('node:vm').runInNewContext(section("const motorFamilies=","let currentMotor,")+";Array.from(voiceTable.keys())");
  assert.ok(ids.length>=68);
  for(const id of ids){
   const result=await page.evaluate(([src,id])=>eval(src)(id,2),[code,id]);
   console.log(id,result);assert.ok(result.rms>.001&&result.peak<1&&result.tail<.001,id);
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
