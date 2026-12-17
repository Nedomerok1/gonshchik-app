// Called by effects-browser.cjs --tri on loopback. Simulate passage of gates on the in-memory match.
module.exports=async function({a,b,app,wait,send,assert,errors}){
 for(const p of [a,b])await p.evaluate(()=>{
  window.before=localStorage.gonshchikPassports;NET.view='modes';NET.net.on('mode.result',res=>window.received=res);
 });
 await send(a,{t:'room.create',mode:'race',max:3,opts:{bots:true,len:1000}});
 await wait(a,()=>!!NET.room?.code);
 const code=await a.evaluate(()=>NET.room.code);
 await send(b,{t:'room.join',code});
 await wait(b,()=>!!NET.room?.code);
 for(const p of [a,b]) await p.evaluate(()=>__modes.renderPage());
 const select=(p,key,v)=>p.evaluate(([key,v])=>{
  const el=document.querySelector(key); if(!el||el.disabled)throw Error(key+' unavailable');
  el.value=v; el.dispatchEvent(new Event('change',{bubbles:true}))
 },[key,v]);
 await select(a,'#triMode','random');
 await wait(b,()=>NET.room.tri?.kind==='random');
 const shared=await b.evaluate(()=>NET.room.tri.common);
 assert.equal(new Set(shared).size,3);
 assert.deepEqual(await b.evaluate(()=>NET.room.players.map(p=>p.trio)),[shared,shared]);
 await select(a,'#triMode','pick');
 await wait(b,()=>document.querySelectorAll('[data-leg]').length===3);
 await select(b,'[data-leg="0"]','civic');
 await wait(a,()=>NET.room.players[1].trio[0]==='civic');
 await select(b,'[data-leg="1"]','gtr');
 await wait(a,()=>NET.room.players[1].trio[1]==='gtr');
 await select(b,'[data-leg="2"]','niva');
 await wait(a,()=>NET.room.players[1].trio[2]==='niva');
 assert.equal(await b.evaluate(()=>document.querySelector('#mdCar').hidden),true);
 await b.evaluate(()=>document.querySelector('#mdReady').click());
 await wait(a,()=>!document.querySelector('#mdStart').disabled);
 console.log('Shared and individual trios, controls, ready OK');
 await a.evaluate(()=>document.querySelector('#mdStart').click());
 for(const p of [a,b])await wait(p,()=>__TX.on&&__TX.net?.models?.length===3);
 const match=app.gs.rooms.get(code).match;
 const driver=match.players.get(await b.evaluate(()=>NET.me));
 const bot=match.bots[0];
 const trio=['civic','gtr','niva'];
 for(let i=0;i<3;i++){
  await wait(b,()=>__TX.net.leg!=null);
  await b.waitForFunction(i=>__TX.net.leg===i,i,{polling:80,timeout:5000});
  await a.waitForFunction(car=>[...__TX.net.rem.values()].some(r=>!r.bot&&r.car===car&&r.m.userData.id===car),trio[i],{polling:80,timeout:5000});
  assert.deepEqual(await b.evaluate(()=>__TX.inspectTri()),[trio[i],trio[i],true,'sport']);
  assert.equal(driver.car,trio[i]);
  await a.waitForFunction(car=>[...__TX.net.rem.values()].some(r=>r.bot&&r.car===car),bot.trio[i],{polling:80,timeout:5000});
  console.log('Leg',i+1,trio[i],bot.car);
  match.passGate(driver,match.goAt+18000*(i+1));
  if(i<2)match.passGate(bot,match.goAt+20000*(i+1));
 }
 match.end(match.goAt+60000,'grace');
 for(const p of [a,b])await wait(p,()=>window.received&& !__TX.net);
 const res=await b.evaluate(()=>window.received);
 assert.equal(res.winner,driver.id);
 assert.deepEqual(res.rows[0].legs,[18,18,18]);
 assert.equal(res.rows[0].time,54);
 assert(res.rows[0].reward.coins>0);
 assert(res.rows.slice(1).every(r=>r.place===0&&!r.reward.coins));
 assert.equal(await b.evaluate(()=>__TX.inspectTri()[3]),'sport');
 await wait(b,()=>!!document.getElementById('mdResRoom'));
 assert(await b.evaluate(()=>document.getElementById('mdResRoom').parentNode.innerText.includes('18.00')));
 assert(await b.evaluate(()=>localStorage.gonshchikPassports===window.before));
 assert.deepEqual(errors,[]);
 console.log('Total, rewards, DNF and garage OK')
};
