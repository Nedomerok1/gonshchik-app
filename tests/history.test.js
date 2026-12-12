const test=require('node:test'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
const estimate=require('node:vm').runInNewContext(html.slice(html.indexOf('function tradeEstimate('),html.indexOf('function marketRender('))+'tradeEstimate');
test('Only isolate a car if the entire opposite bundle has a coin estimate',()=>{
 const car='car:niva',box='c:case',api={CASES:{case:{price:500}},allVehicleVariants:[{id:'niva'}],vehicleValue:()=>1000};
 const cost=(left,right)=>estimate({left,right},car,api);
 assert.equal(cost([car],[car,box,box]),2000);
 assert.equal(cost([box],[car]),500);
 assert.equal(cost([box,car],[box]),null);
 assert.equal(cost([car],['paint:p',box]),null);
});
