const assert=require('node:assert/strict'),test=require('node:test');
const s=require('node:fs').readFileSync('index.html','utf8');
const roll=Function('modelOf','return '+s.slice(s.indexOf('function garageRoll('),s.indexOf('const roll=document.createElement'))) (x=>x.split('~')[0]);
test('garage random respects eligibility, copies and empty list',()=>{
  const keys=['sport','ural','ural~2'];
  assert.equal(roll(keys,'sport',()=>false),undefined);
  assert.equal(roll(keys,'sport',k=>k==='sport'),'sport');
  assert.equal(roll(keys,'ural',()=>true),'sport');
  assert.equal(roll(keys,'ural',k=>k!=='sport'),'ural~2');
  assert.equal(roll(keys,'sport',()=>true,()=>.99),'ural~2');
});
