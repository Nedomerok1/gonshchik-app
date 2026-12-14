const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('fs').readFileSync('index.html','utf8');
test('saved mixer levels and mute round trip',()=>{
 let saved=JSON.stringify({engineVolume:41,sfxVolume:54,musicVolume:31});
 function boot(){
  const nodes={},$=id=>nodes[id]??={value:id==='masterVolume'?80:65,min:0,max:100,addEventListener(k,f){this[k]=f},setAttribute(){}};
  const ctx={$,localStorage:{getItem:()=>saved,setItem:(k,v)=>saved=v},audioCtx:{currentTime:0},sfxEnabled:true,musicEnabled:true,uiSound(){}};
  for(const n of ['ambient','music','sfx','master','engine'])ctx[n+'Gain']={gain:{setTargetAtTime(v){this.value=v}}};
  vm.runInNewContext(html.slice(html.indexOf('function applyVolumes(){'),html.indexOf('// ===== ЗВУК v2'))+html.slice(html.indexOf('function initPlayerSettings(){'),html.indexOf('initPlayerSettings();')+21),ctx);
  return {ctx,$};
 }
 const {ctx,$}=boot();
 for(const [id,v] of [['ambientVolume',22],['masterVolume',0],['masterVolume',77]]){$(id).value=v;$(id).input()}
 $('sfxToggle').click();$('musicToggle').click();
 for(const name of ['sfx','music'])assert.equal(ctx[name+'Gain'].gain.value,0);
 // Effects switch no longer silences the engine and the world: they have their own sliders.
 assert.equal(ctx.engineGain.gain.value,.41);assert.equal(ctx.ambientGain.gain.value,.22);
 $('sfxToggle').click();$('musicToggle').click();
 for(const c of [ctx,boot().ctx])for(const [k,v] of Object.entries({master:.77,ambient:.22,engine:.41,sfx:.54,music:.31}))assert.equal(c[k+'Gain'].gain.value,v);
});

test('All sound switch silences the game and restores the previous levels',()=>{
 let saved=JSON.stringify({masterVolume:70,engineVolume:41});
 function boot(){
  const nodes={},$=id=>nodes[id]??={value:id==='masterVolume'?80:65,min:0,max:100,addEventListener(k,f){this[k]=f},setAttribute(k,v){this[k]=v}};
  const ctx={$,localStorage:{getItem:()=>saved,setItem:(k,v)=>saved=v},audioCtx:{currentTime:0},sfxEnabled:true,musicEnabled:true,uiSound(){}};
  for(const n of ['ambient','music','sfx','master','engine'])ctx[n+'Gain']={gain:{setTargetAtTime(v){this.value=v}}};
  vm.runInNewContext(html.slice(html.indexOf('function applyVolumes(){'),html.indexOf('// ===== ЗВУК v2'))+html.slice(html.indexOf('function initPlayerSettings(){'),html.indexOf('initPlayerSettings();')+21),ctx);
  return {ctx,$};
 }
 let {ctx,$}=boot();
 assert.equal(ctx.masterGain.gain.value,.7);
 $('allSoundToggle').click();
 assert.equal(ctx.masterGain.gain.value,0);assert.equal($('allSoundToggle')['aria-checked'],'false');
 assert.equal($('masterVolume').value,70);assert.equal(ctx.engineGain.gain.value,.41);
 ({ctx,$}=boot());
 assert.equal(ctx.masterGain.gain.value,0,'mute survives restart');
 $('allSoundToggle').click();
 assert.equal(ctx.masterGain.gain.value,.7,'previous level restored');
 $('allSoundToggle').click();$('masterVolume').value=55;$('masterVolume').input();
 assert.equal(ctx.masterGain.gain.value,.55,'moving master volume unmutes');
 assert.equal(JSON.parse(saved).muted,false);
});
