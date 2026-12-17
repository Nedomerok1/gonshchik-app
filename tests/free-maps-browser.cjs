// Called by effects-browser.cjs --maps. Two real WebSocket sessions on loopback.
module.exports=async({a,b,wait,send,assert,errors})=>{
 const room=p=>p.evaluate(()=>NET.room);
 const maps=await a.evaluate(()=>[...NET.freeMaps]);
 const [initial]=maps;
 await a.evaluate(()=>{NET.view='modes'});
 await b.evaluate(()=>{NET.view='modes'});
 await send(a,{t:'room.create',mode:'free',map:'desert'});
 await wait(a,()=>NET.room&&NET.room.mode==='free');
 const first=await room(a);
 assert.equal(first.map,initial);assert.deepEqual(first.maps,maps);
 await send(b,{t:'room.join',code:first.code});
 await wait(a,()=>NET.room.players.length===2);
 await wait(b,()=>NET.room&&NET.room.players.length===2);
 const choices=(p,key)=>p.evaluate(k=>[...document.querySelectorAll('#mdRoom [data-'+k+']')].map(e=>e.dataset[k]),key);
 assert.deepEqual(await choices(a,'pickmap'),maps);
 await a.evaluate(()=>document.querySelector('#mdRoom [data-pickmap="pauberg"]').click());
 await wait(b,()=>NET.room.map==='pauberg');
 await send(a,{t:'room.config',map:'village',opts:{mapVote:true}});
 await wait(b,()=>NET.room.opts.mapVote);
 assert.equal((await room(b)).map,'pauberg');
 assert.deepEqual(await choices(b,'vote'),maps);
 await b.evaluate(()=>document.querySelector('#mdRoom [data-vote="pauberg"]').click());
 await wait(a,()=>NET.room.players.some(p=>p.vote==='pauberg'));
 // Simulate the mixed list and stale start packet of a server predating 2.47.
 await b.evaluate(()=>NET.net._emit('room.state',{...NET.room,maps:['city','village','desert',...NET.freeMaps]}));
 assert.deepEqual(await choices(b,'vote'),maps);
 await b.evaluate(()=>{
  localStorage.gonshchikLastFreeMap='village';
  localStorage.gonshchikMap='desert';
  NET.net._emit('room.state',{...NET.room,map:'city'});
  NET.net._emit('mode.start',{mode:'free',map:'city',raceId:'legacy'});
 });
 await wait(b,()=>NET.room===null);
 await wait(a,()=>NET.room.players.length===1);
 assert.deepEqual(await b.evaluate(()=>[...document.querySelectorAll('#mdSetup [data-o="map"] option')].map(o=>o.value)),maps);
 assert(await b.evaluate(()=>localStorage.gonshchikMap==='desert'&&localStorage.gonshchikBest==='12875'&&document.getElementById('mdSetup').style.display!=='none'));
 assert(await b.evaluate(()=>!__TX.on&&!HVA.active&&!NET.race));
 await send(b,{t:'room.join',code:first.code});
 await wait(b,()=>NET.room?.map==='pauberg');
 assert.equal(await b.evaluate(()=>NET.lastFreeMap()),'pauberg');
 assert.deepEqual(errors,[]);
 console.log('Free ride: creation, host, vote, old room, prevented road start and rejoin OK');
};
