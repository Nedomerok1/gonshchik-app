const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const vm=require('node:vm');

test('Leaving a 2027 multi-roll awards each prize once, including completed cells',async()=>{
  const timers=new Map();
  let gifts=0;
  const node=()=>({append(){},style:{setProperty(){}},classList:{add(){}}});
  const context={
    document:{createElement:node,createTextNode:node},EN_:()=>false,L:ru=>ru,
    window:{__NYC:{POOL:[{k:'gift',it:{n:2},w:1}],draw(){},title(){}},__nyGifts:{add:n=>gifts+=n}},
    pickBy:pool=>pool[0],setInterval(){},clearInterval(){},
    setTimeout(fn,delay){timers.set(delay,fn);return delay},clearTimeout:id=>timers.delete(id)
  };
  const source=html.slice(html.indexOf('function flick(d,box'),html.indexOf('function summary(d,res)'));
  const flick=vm.runInNewContext(source+';flick',context);
  const ctl=new AbortController();
  const results=[0,1,2].map(i=>flick({k:'ny'},node(),i,null,ctl.signal));
  timers.values().next().value();
  assert.equal(gifts,2);
  ctl.abort();
  await Promise.all(results);
  assert.equal(gifts,6);
  assert.equal(timers.size,0);
});

test('Market selection has no single-case opening action',()=>{
  assert.doesNotMatch(html,/marketSend\(['"]open['"]/);
  assert.match(html,/A\.openCars=async/);
});
