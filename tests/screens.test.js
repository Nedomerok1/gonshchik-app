const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
test('Only unique screens enter the draw, including after trades',()=>{
 const start=html.indexOf(" const st={own:[],sel:'ram'}");
 const source=html.slice(start,html.indexOf(' const nm=o=>',start));
 const math=Object.create(Math);
 let raw=JSON.stringify({own:['sh1','ny1','fx1'],sel:'mix'});
 const api=vm.runInNewContext(source+';({readScreens,choose,count,add})',{
  Math:math,K:'ls',LIST:['ram','sh1','ny1','fx1','sh2'].map(id=>({id})),
  localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v}
 });
 for(let i=0;i<99;i++)api.add('sh1');
 api.readScreens(raw);
 assert.equal(api.count('sh1'),100);
 const counts={};
 for(let i=0;i<400;i++){
  math.random=()=>(i+.5)/400;
  const id=api.choose().id;
  counts[id]=(counts[id]||0)+1;
 }
 assert.deepEqual(counts,{ram:100,sh1:100,ny1:100,fx1:100});
 api.readScreens('{"own":["sh1"],"sel":"sh1"}');
 assert.equal(api.choose().id,'sh1');
 api.readScreens('{"own":[],"sel":"sh1"}');
 assert.equal(api.choose().id,'ram');
});
test('Shuffle precedes every screen sort order',()=>{
 const source=html.slice(html.indexOf('function itemSortOptions('),html.indexOf('const techKey='));
 const {orderedItems,itemSortOptions}=vm.runInNewContext(source+';({orderedItems,itemSortOptions})',{
  lang:'ru',Option:function(text,key){this.key=key}
 });
 const modes=[],mix={pinned:true};
 itemSortOptions({add:o=>modes.push(o.key)},'ls');
 assert.equal(modes.length,6);
 for(const mode of modes)assert.equal(orderedItems([{count:8},{video:true},mix],mode)[0],mix);
});
