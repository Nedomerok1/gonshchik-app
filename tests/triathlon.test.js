const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const ui=fs.readFileSync('src/ui/triathlon.js','utf8');
const net=fs.readFileSync('src/multiplayer/triathlon.js','utf8');
const html=fs.readFileSync('index.html','utf8');
const context=vm.createContext({T:a=>a,esc:String,API:{carName:String},srvHas:k=>k==='triathlon'});
vm.runInContext(ui+'\n'+net,context);
test('Triathlon controls swap existing models and leave the original server order intact',()=>{
 const cars=['a','b','c'];
 assert.deepEqual([...context.triMove(cars,0,'c')],['c','b','a']);
 assert.deepEqual([...context.triMove(cars,1,'d')],['a','d','c']);
 assert.deepEqual(cars,['a','b','c']);
 const room={mode:'race',map:'pauberg',phase:'lobby',tri:{kind:'pick',ids:cars}};
 const choices=context.triBox(room,{trio:cars},false);
 assert.match(choices,/id="triMode" disabled/);
 assert.equal(choices.match(/data-leg=/g).length,3);
 assert.equal(context.triBox({...room,mode:'free'},null,false),'');
 assert.equal(context.triBox({...room,map:'track'},null,false),'');
});
test('Triathlon changes at the confirmed gate and remains in the last car through finish',()=>{
 for(const span of [1,4,7,13]) {
  const cuts=[span,span*2,span*3];
  for(let n=0;n<=span*3;n++)assert.equal(context.triLeg(cuts,n),Math.min(2,Math.floor(n/span)));
 }
});
test('Triathlon order and switches are embedded in the standalone game',()=>{
 assert(html.includes(ui)&&html.includes(net));
 assert(html.includes("if(!m.tri&&vd==='win'"));
 assert(html.includes('if(TX.on&&!TX.net?.tri&&S.passMeters>0)'));
});
