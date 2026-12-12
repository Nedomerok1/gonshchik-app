const test=require('node:test'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
const {driveLayout,drivePull,driveTurn}=require('node:vm').runInNewContext(
 html.slice(html.indexOf('const frontDrive='),html.indexOf('function roadSteerSpeed'))+'({driveLayout,drivePull,driveTurn})');
test('Drive layout follows the model and leaves special vehicles alone',()=>{
 for(const [id,type] of [['nsx','AWD'],['ny_comet','AWD'],['sport','FWD'],['samara','FWD'],['niva','AWD'],['mustang','RWD'],['impreza','AWD'],['civic','FWD']])
  assert.equal(driveLayout({id}),type);
 for(const model of ['bike','ural_sidecar','fx'])assert.equal(driveLayout({id:'special',model}),'');
});
test('Traction at launch and power steering change with surface and load',()=>{
 for(const wet of [0,.5,1]){
  const turn=k=>driveTurn(k,80,-1,true,wet);
  assert.ok(turn('FWD')<turn('AWD')&&turn('AWD')<turn('RWD'));
  assert.ok(drivePull('AWD',0,0,wet)>drivePull('RWD',0,0,wet));
  for(const k of ['FWD','RWD','AWD']){
   assert.equal(driveTurn(k,80,1,false,wet),1);
   assert.equal(driveTurn(k,80,1,true,wet),turn(k));
   assert.equal(drivePull(k,100,0,wet),1);
   assert.ok(drivePull(k,0,1,wet)>0);
  }
 }
});
