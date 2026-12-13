const test=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const script=html.slice(html.indexOf('function initPlayerSettings()'),html.indexOf('initPlayerSettings();')+'initPlayerSettings();'.length);
function openGame(storage){
 const controls={};
 function $(id){
  return controls[id]??={
   addEventListener(event,fn){this[event]=fn},
   setAttribute(name,value){this[name]=value}
  };
 }
 for(const [,id,min,max,value] of html.matchAll(/<input type="range" id="(\w+)" min="(\d+)" max="(\d+)" value="(\d+)"/g))
  Object.assign($(id),{min,max,value});
 require('node:vm').runInNewContext(script,{$,sfxEnabled:true,musicEnabled:true,applyVolumes(){},uiSound(){},
  localStorage:{getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)}});
 return controls;
}
test('Player settings survive reopening, including mute and zero volume',()=>{
 const storage=new Map(),game=openGame(storage);
 game.sfxToggle.click();
 game.musicToggle.click();
 for(const [id,value] of Object.entries({sfxVolume:'0',engineVolume:'42',musicVolume:'10',sensitivity:'170'})){
  game[id].value=value;
  game[id].input();
 }
 const next=openGame(storage);
 assert.equal(next.musicToggle['aria-checked'],'false');
 assert.equal(next.sfxToggle['aria-checked'],'false');
 assert.deepEqual([next.sfxValue,next.engineValue,next.musicValue,next.sensValue].map(el=>el.textContent),['0%','42%','10%','170%']);
});
test('Invalid settings fall back individually',()=>{
 const game=openGame(new Map([['gonshchikPlayerSettings','{"sensitivity":0,"musicEnabled":"false","engineVolume":22}']]));
 assert.equal(game.sensValue.textContent,'100%');
 assert.equal(game.musicToggle['aria-checked'],'true');
 assert.equal(game.engineValue.textContent,'22%');
});
