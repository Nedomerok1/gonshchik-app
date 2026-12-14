'use strict';
// v468: личные соперники во вкладке «Друзья» (сервер 2.41.0)
const test=require('node:test'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','index.html'),'utf8');

test('Friends tab shows meetings, wins, losses and streak for friends and rivals',()=>{
 const a=html.indexOf('function rvLine('),b=html.indexOf('function profileTop(');
 assert.ok(a>0&&b>a);
 const src=html.slice(a,b).replace(/\{const st=document\.createElement\('style'\)[^\n]*\n/,'');
 const api=require('node:vm').runInNewContext(`
 const T=(ru)=>ru, escDriver=s=>String(s), socialStatus=()=>'', socialText={};
 let pending=null,notice='',visitor=null,confirmId='',draft='';
 let roster={incoming:[],outgoing:[],friends:[{id:'b',nick:'Борис',rv:{n:5,w:3,l:1,s:3,b:3}}],rivals:[{id:'c',nick:'Вера',n:2,w:0,l:2,s:-2,b:0}]};
 ${src}
 ({friendsPanel,rvLine,empty(){roster.rivals=[]}})
 `);
 const h=api.friendsPanel();
 assert.match(h,/Борис[\s\S]*встречи 5[\s\S]*победы 3[\s\S]*поражения 1[\s\S]*серия 3/);
 assert.match(h,/Соперники · 1[\s\S]*Вера[\s\S]*2 поражения подряд/);
 api.empty();
 assert.match(api.friendsPanel(),/Здесь появятся игроки/);
});
