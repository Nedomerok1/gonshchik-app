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
 for(const name of ['ambient','engine','sfx','music'])assert.equal(ctx[name+'Gain'].gain.value,0);
 $('sfxToggle').click();$('musicToggle').click();
 for(const c of [ctx,boot().ctx])for(const [k,v] of Object.entries({master:.77,ambient:.22,engine:.41,sfx:.54,music:.31}))assert.equal(c[k+'Gain'].gain.value,v);
});
