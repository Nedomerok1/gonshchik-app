const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync('index.html','utf8');
for(const marker of ["make('lemans')","hvCkMake('mt_grom')"])test(marker+' LCD',()=>{
  const start=html.indexOf('g.userData.tick=',html.indexOf(marker));
  const code=html.slice(start,html.indexOf('lcd.t.needsUpdate=true}',start)+'lcd.t.needsUpdate=true}'.length);
  const g={userData:{}},noop=()=>{},texts=[],lcd={t:{},x:{fillText:v=>texts.push(v),fillRect:noop}};
  vm.runInNewContext(code,{g,lcd,body:{},fit:noop,hvCkBase:noop,hvCkSpd:()=>80,speed:80,distance:0,lang:'ru',rpmOf:()=>.5,hvCkRpm:()=>.5,performance:{now:()=>100},leds:[],t:0,sv:String,su:()=>'km/h',gearOf:()=>3,hvCkGear:()=>3});
  for(let i=0;i<2;i++){
    texts.length=0;lcd.t.needsUpdate=false;g.userData.tick(.1,0);
    assert.equal(lcd.t.needsUpdate,true);assert.deepEqual(texts.slice(0,2),[3,'80']);
  }
});
