// Prepare a client reissue in a clean, separate directory. Never publish or change player data.
const fs=require('node:fs'), path=require('node:path'), crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const [source,next,dest]=process.argv.slice(2);
const current=JSON.parse(fs.readFileSync(path.join(root,'version.json'))).build;
if(!/^\d+$/.test(source)||!/^\d+$/.test(next)||!Number.isSafeInteger(+next)||+next<=current||+next<=+source||!dest)
 throw Error('Usage: node scripts/prepare-rollback.js <release to undo> <new higher build> <new directory>');
const tag='rollback-before-v'+source;
const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:128*1024*1024});
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const meta=JSON.parse(git('show',tag+':version.json'));
const old=git('show',tag+':index.html');
if(meta.build!==+source-1||meta.sha256!==hash(old))throw Error('Invalid rollback tag or SHA-256');
const key="GAME_BUILD = 'v"+meta.build+"'";
if(old.toString().split(key).length!==2)throw Error('Ambiguous GAME_BUILD');
const out=path.resolve(dest);
fs.mkdirSync(out);
execFileSync('tar',['-xf','-','-C',out],{input:git('archive',tag)});
const file='gonshchik_v'+next+'.html';
const candidate=old.toString().replace(key,"GAME_BUILD = 'v"+next+"'");
fs.writeFileSync(path.join(out,file),candidate,{flag:'wx'});
fs.writeFileSync(path.join(out,'index.html'),candidate);
fs.writeFileSync(path.join(out,'version.json'),JSON.stringify({build:+next,file,sha256:hash(candidate)}));
// v433 shipped with a pre-v430 Civic cache expectation. Correct only the
// exported test fixture for that exact client. Never patch the archived HTML.
if(meta.build===433 && meta.sha256==='5a1f05d55769f8602f9119e0748fddf6b6fde1a8f9b3feda06ea4dc8daa0e144'){
 const fixture=path.join(out,'tests/cache.test.js');
 const test=fs.readFileSync(fixture,'utf8');
 fs.writeFileSync(fixture,test.replace("'civic|363|","'civic:road430|363|")
  .replace("'stock:civic'","'stock:civic:road430'"));
 console.log('v433 export: restored Civic :road430 cache expectations in tests/cache.test.js');
}
const run=(...args)=>execFileSync(process.execPath,args,{cwd:out,stdio:'inherit'});
run('--test',...fs.readdirSync(path.join(out,'tests')).filter(f=>f.endsWith('.test.js')).map(f=>'tests/'+f));
run('publish.js',file);
const built=JSON.parse(fs.readFileSync(path.join(out,'version.json')));
if(built.build!==+next||built.sha256!==hash(candidate)||hash(fs.readFileSync(path.join(out,'index.html')))!==built.sha256)
 throw Error('Invalid rollback result');
console.log('Local rollback candidate only:',out,built.sha256);
