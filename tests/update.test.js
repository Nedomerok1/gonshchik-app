// Run with node --test tests/update.test.js. No production traffic or player data.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto'), vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const client=read('index.html').split('<script id="autoUpdate">')[1].split('</script>')[0];
const shell=read('app/main.js').split("const UPD_DIR =")[1].split('let win = null;')[0];
function setup(t){
  const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gonshchik-test-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const game=path.join(dir,'bundle');
  fs.mkdirSync(game);
  fs.writeFileSync(path.join(game,'version.json'),'{"build":332}');
  let manifest,content,watch,tick;
  const calls=[];
  const screen={
    location:{protocol:'app:',reload(){screen.reloads++}},reloads:0,
    NET:{build:'v332'},menu:true,
    document:{
      querySelector:s=>s.includes('#play')?{offsetWidth:screen.menu?90:0}:null,
      querySelectorAll:()=>[],getElementById:()=>null,
      createElement:()=>({style:{},querySelectorAll:()=>[{},{}]}),
      body:{appendChild(){screen.prompts++}}
    },
    prompts:0,MutationObserver:class{constructor(fn){watch=fn}observe(){}},
    setInterval(fn){tick=fn;return 1},clearInterval(){tick=null}
  };
  screen.window=screen;
  vm.createContext(screen);
  vm.runInContext(client,screen);
  const host={path,fs,crypto,Buffer,GAME_DIR:game,UPDATE_BASE:'https://example.org/',app:{getPath:()=>dir},
    win:{isDestroyed:()=>false,webContents:{async executeJavaScript(js){vm.runInContext(js,screen)}}},
    net:{async fetch(url){calls.push(url);return url.includes('version.json')?
      {ok:true,json:async()=>manifest}:{ok:true,arrayBuffer:async()=>content}}}};
  vm.runInNewContext('const UPD_DIR ='+shell,host);
  async function publish(build,bad=false){
    content=Buffer.from('v'+build);
    manifest={build,sha256:crypto.createHash('sha256').update(content).digest('hex')};
    if(bad)content=Buffer.from('incomplete');
    await host.checkUpdate();
  }
  return {screen,publish,calls,active:()=>fs.readFileSync(host.activeIndex(),'utf8'),tick:()=>tick?.(),legacy:build=>watch([{addedNodes:[{
    nodeName:'DIV',querySelectorAll:()=>[{},{}],firstChild:{nodeValue:'Скачана новая версия игры v'+build},remove(){}
  }]}])};
}
test('download only the latest build and verify its hash',async t=>{
  const c=setup(t);
  await c.publish(350,true);
  assert.equal(c.screen.reloads,0);
  await c.publish(350);
  assert.equal(c.active(),'v350');
  assert.equal(c.screen.reloads,1);
  assert.equal(c.screen.prompts,0);
  assert.equal(c.calls.length,4);
  assert.match(c.calls[3],/index.html\?b=350$/);
});
test('one optional update, then automatic after two missed releases at the menu',async t=>{
  const c=setup(t);
  await c.publish(333);
  assert.equal(c.screen.prompts,1);
  c.screen.menu=false;
  await c.publish(334);
  c.tick();
  assert.equal(c.screen.reloads,0);
  c.screen.menu=true;
  c.tick();c.tick();
  assert.equal(c.screen.reloads,1);
  assert.equal(c.active(),'v334');
});
test('older Windows launcher notification supports direct upgrade',t=>{
  const c=setup(t);
  c.legacy(333);
  assert.equal(c.screen.reloads,0);
  c.legacy(337);
  assert.equal(c.screen.reloads,1);
});
