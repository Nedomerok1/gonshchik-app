const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('src/ui/courier.js','utf8');
function setup(){
 const S={},TX={on:true,lms:[{name:'Парк',T:{x:400,z:1}}]};
 const env={S,TX,lang:'ru',route:()=>({len:400}),coinBoost:()=>1,bonusRemainder:0,engine(){},say(){},
  hud:{state:{},root:{append(){}}},document:{getElementById:()=>({}),createElement:()=>({setAttribute(){},remove(){}})}};
 vm.runInNewContext('Math.random=()=>.8;'+code+';this.api=courier;',env);
 return env
}
test('Courier — time, driving and impact penalties have a floor',()=>{
 const price=setup().cargoPrice;
 assert.equal(price(100,5,10,0,0),100);
 assert.equal(price(100,5,10,1,0),88);
 assert.equal(price(100,5,10,0,2),95);
 assert.equal(price(100,10,10,0,0),75);
 assert.equal(price(100,10,10,9,100),30);
 for(let i=1;i<=100;i++)assert(price(700,i,100,1,1)<=price(700,i-1,100,1,1));
});
test('Courier — only the local taxi can take cargo, with an exclusive job slot',()=>{
 const {api,S,TX}=setup(),call=()=>api.dispatch({x:0,z:1});
 for(const flag of ['pass','free','giants','crashed']){
  S[flag]=true;
  for(let i=0;i<4;i++)assert.equal(call(),false);
  S[flag]=false
 }
 TX.net={};for(let i=0;i<4;i++)assert.equal(call(),false);TX.net=null;
 assert.equal(call(),false);assert.equal(call(),false);assert.equal(call(),true);
 assert.equal(S.phase,'cargoOffer');assert.equal(call(),false);
 assert.equal(api.busy,true);api.reset();assert.equal(api.busy,false);
});
