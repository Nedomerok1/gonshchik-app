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
const run=(...args)=>execFileSync(process.execPath,args,{cwd:out,stdio:'inherit'});
run('--test',...fs.readdirSync(path.join(out,'tests')).filter(f=>f.endsWith('.test.js')).map(f=>'tests/'+f));
run('publish.js',file);
const built=JSON.parse(fs.readFileSync(path.join(out,'version.json')));
if(built.build!==+next||built.sha256!==hash(candidate)||hash(fs.readFileSync(path.join(out,'index.html')))!==built.sha256)
 throw Error('Invalid rollback result');
console.log('Local rollback candidate only:',out,built.sha256);
