const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('src/ui/race-hud.js','utf8');
test('offline build includes shared HUD for both race tables',()=>{
 const html=fs.readFileSync('index.html','utf8');
 assert.ok(html.includes(' // <src/ui/race-hud.js>\n'+source+' // </src/ui/race-hud.js>'));
 assert.equal(html.match(/drawTrackRows\(trkTable,/g).length,2);
 assert.doesNotMatch(html,/trkTable\.innerHTML\s*=/)
});
test('stable gauge never replaces its text node and only writes changes',()=>{
 let value='10',n=0;
 const first={nodeType:3,get data(){return value},set data(v){value=v;n++}};
 const set=vm.runInNewContext(source+';raceText');
 const el={firstChild:first,lastChild:first};
 for(let j=0;j<120;j++)set(el,10);
 assert.equal(n,0);set(el,11);set(el,'11');
 assert.equal(n,1);assert.equal(value,'11')
});
