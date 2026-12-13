const test=require('node:test');
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const driverCard=require('node:vm').runInNewContext(html.slice(html.indexOf('function driverCard('),html.indexOf('const driverKey='))+'driverCard');
const models=new Set(['golf','brown','countach','m3']);
const card=(data={})=>JSON.parse(JSON.stringify(driverCard(Object.fromEntries(
 Object.entries(data).map(([k,v])=>['gonshchik'+k,typeof v==='string'?v:JSON.stringify(v)])
),models)));

test('Default driver card and broken or obsolete settings are safe',()=>{
 const c=card({Driver:'{',OwnedCars:'null',Achievements:[],Best:'-1',NYClaimed:'bad'});
 assert.deepEqual(c.show,['sport']);
 assert.equal(c.favorite,'sport');assert.equal(c.title,'');assert.equal(c.best,0);
 assert.deepEqual(c.badges,[false,false,false,false]);
 assert.match(html,/var SYNC = \['gonshchikDriver'/);
});

test('Showcase uses one model per slot and best passport among copies',()=>{
 const data={OwnedCars:['golf','brown','m3','countach','golf~2'],EquippedCar:'golf~2',
   Passports:{golf:{s:24},'golf~2':{w:2},brown:{s:113,m:22},m3:{s:113,m:56},countach:{s:150}}};
 const c=card(data);
 assert.equal(c.favorite,'golf');
 assert.deepEqual(c.show,['golf','countach','m3']);
 data.Driver={favorite:'brown',show:['brown','golf','countach']};
 assert.equal(card(data).favorite,'brown');
 assert.deepEqual(card(data).show,['brown','golf','countach']);
 data.OwnedCars=['golf~2','countach','m3'];
 assert.equal(card(data).favorite,'golf');
 assert.deepEqual(card(data).show,['golf','countach','m3']);
});

test('Event titles use distinct claimed calendar days and persistent gift milestones',()=>{
 const data={Driver:{title:'winter'},NYClaimed:['calendar2027:0','calendar2027:0','calendar2027:35',3],
   Achievements:{titles:['t_vet'],title:'t_vet',n:{spd:188,bestCoins:777}},
   Progress:{totalXp:120,runs:17},TotalDist:9000,Best:2100};
 const c=card(data);
 assert.equal(c.days,1);assert.deepEqual(c.badges,[true,false,false,true]);assert.equal(c.title,'t_vet');
 assert.deepEqual([c.xp,c.runs,c.distance,c.best,c.speed,c.coins],[120,17,9000,2100,188,777]);
 data.NYClaimed=Array.from({length:7},(_,i)=>'calendar2027:'+i);
 assert.equal(card(data).title,'winter');
 data.Driver.title='polar';assert.equal(card(data).title,'t_vet');
 data.NYClaimed=Array.from({length:21},(_,i)=>'calendar2027:'+i);
 assert.equal(card(data).title,'polar');
 data.Driver.title='level';assert.equal(card(data).title,'');
});

test('A live acceptance clears the pending request and removal closes a friend card',()=>{
 const src=html.slice(html.indexOf('function socialReply('),html.indexOf('function socialStart('));
 const api=require('node:vm').runInNewContext(`
 let roster={outgoing:[{id:'a'}]},visitor=null,notice='request';
 const socialStatus=()=>'', updateSocial=()=>{};
 ${src}
 ({socialReply,open(){visitor={id:'a'}},result:()=>[notice,visitor]})
 `);
 api.socialReply({friends:[{id:'a'}],outgoing:[]});
 assert.equal(api.result()[0],'accept');
 api.open();api.socialReply({friends:[],outgoing:[]});
 assert.equal(api.result()[1],null);
});
