const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync('index.html','utf8');
test('Main navigation keeps race actions available and switches secondary actions',()=>{
 const nodes={},classes=new Set();
 const button=()=>({dataset:{},style:{setProperty(){}},setAttribute(k,v){this[k]=v},focus(){}});
 const nav={append(b){nodes[b.id]=b},addEventListener(k,f){this[k]=f},classList:{
  contains:k=>classes.has(k),add:k=>classes.add(k),toggle(k,on){if(on)classes.add(k);else classes.delete(k)}
 }};
 const document={querySelector:()=>nav,createElement:button,getElementById:id=>nodes[id]??=button(),documentElement:{lang:'ru'}};
 const src=html.slice(html.indexOf(" const nav=document.querySelector('#mainPage .menuBtns');")).split('</script>')[0];
 vm.runInNewContext('(()=>{'+src,{document,MutationObserver:class{observe(){}}});
 assert.equal(nodes.navMore.textContent,'ЕЩЁ');
 assert.equal(nodes.garageBtn.dataset.nav,'base');
 assert.equal(nodes.marketBtn.dataset.nav,'extra');
 assert.ok(!nodes.play&&!nodes.onlineBtn);
 nodes.navMore.onclick();
 assert.ok(classes.has('expanded'));
 assert.equal(nodes.navMore.textContent,'НАЗАД');
 document.documentElement.lang='en';
 nav.keydown({key:'Escape',stopPropagation(){}});
 assert.equal(nodes.navMore.textContent,'MORE');
 assert.ok(!classes.has('expanded'));
});
