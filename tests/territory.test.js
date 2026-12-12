const {test}=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const palette=html.match(/const PALETTE = \[0x22d3ee,.*?\];/)[0];
const source=html.slice(html.indexOf('function territoryColor('),html.indexOf('function territoryMarkers('));
const choose=require('node:vm').runInNewContext(palette+source+';territoryColor');
function assign(bases){
  const colors=[];
  for(const base of bases){
    const {paint,rim}=choose(base,colors);
    assert.equal(paint,base);
    assert.notEqual(rim,base);
    colors.push(rim);
  }
  return colors;
}
test('Eight identical paints have stable, distinct accents on a white map',()=>{
  for(const color of [0xc4161c,0xffffff,0,0xe5e5dd,0xffd45e]){
    const paints=Array(8).fill(color),a=assign(paints);
    assert.deepEqual(a,assign(paints));
    assert.equal(new Set(a).size,8);
    for(const [i,c] of a.entries()){
      for(const d of [...a.slice(0,i),0xffffff]){
        const gaps=[0,8,16].map(b=>((c>>b)&255)-((d>>b)&255));
        assert(Math.hypot(...gaps)>90);
      }
    }
  }
});
test('Distinct paints keep their original colour',()=>{
  const paints=[0xff0000,0x00ff00,0x0000ff];
  assert.equal(new Set(assign(paints)).size,3);
});
