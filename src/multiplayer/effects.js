// Match-scoped cosmetics. Keep peer materials, sounds and timers out of player saves.
function raceEffects(net){
 const peers=new Map(),voices=new Map();
 let raceId=null,spectating=false,localBody=null,activeHorn=null,pulse=0,ownCar=null;
 const supported=()=>net.welcome?.features?.includes('race-effects');
 const available=()=>!!raceId&&!spectating&&net.online&&supported();
 const send=data=>{if(available())net.send({t:'race.effects',raceId,...data})};
 function lift(mm){
  if(Number.isInteger(mm)&&net.welcome?.features?.includes('air-suspension'))send({lift:mm})
 }
 function publish(){
  if(!available())return;
  const foreign=ownCar&&ownCar!==modelOf(equippedUnit);
  const amount=localBody?.userData.__dirt?.state?.u?.value??(foreign?0:window.__dirt?.get(equippedUnit));
  if(Number.isFinite(amount))send({dirt:Math.round(100*amount)})
 }
 function silence(id){
  const v=voices.get(id);if(!v)return;
  clearTimeout(v.timer);voices.delete(id);
  const t=audioCtx.currentTime;
  v.sound.stop(t);
  v.bus.gain.setTargetAtTime(0,t,.025);
  setTimeout(()=>v.bus.disconnect(),180)
 }
 function mute(){for(const id of voices.keys())silence(id);activeHorn=null}
 function end(m){
  if(m?.raceId&&raceId!==m.raceId)return;
  clearInterval(pulse);pulse=0;mute();peers.clear();raceId=null;localBody=null;ownCar=null
 }
 function begin(m){
  if(!m.raceId||!supported())return;
  if(m.raceId!==raceId||spectating!==!!m.spec)end();
  raceId=m.raceId;spectating=!!m.spec;
  ownCar=m.tri?'loaner':m.grid?.find(p=>p.id===net.id)?.car;
  clearInterval(pulse);let i=0;
  if(!spectating)pulse=setInterval(()=>{
   // Periodic full values let late joiners see existing dirt.
   if(i%12===0)publish();
   if(i%4===0&&typeof airRide!=='undefined')lift(airRide.target);
   if(activeHorn&&!document.hidden)send({horn:activeHorn});
   i++
  },500)
 }
 function register(id,body){
  if(!raceId||!body||id==null||id===net.id)return;
  peers.set(id,{body,level:null})
 }
 function play(id,key){
  const catalog=window.__horns;
  if(key===null){const v=voices.get(id);if(v?.held)silence(id);return}
  if(!audioCtx||!sfxGain||!sfxEnabled||document.hidden||audioCtx.state!=='running')return;
  const def=catalog?.HORNS.find(h=>h.id===key);if(!def)return;
  let v=voices.get(id);
  if(v&&!v.held)return;
  if(v&&v.key!==key){silence(id);v=null}
  if(!v){
   const bus=audioCtx.createGain();bus.gain.value=.28;bus.connect(sfxGain);
   const start=audioCtx.currentTime,sound=catalog.sound(def,audioCtx,bus,start);
   v={bus,key,sound,held:sound.end===Infinity,length:(sound.end-start)*1000};
   voices.set(id,v)
  }
  clearTimeout(v.timer);
  v.timer=setTimeout(()=>silence(id),v.held?1350:v.length+90)
 }
 function receive(m){
  const p=peers.get(m.id);
  if(!p||!raceId||m.raceId!==raceId||m.id===net.id)return;
  if(m.lift!==undefined&&typeof airRide!=='undefined')airRide.receive(p.body,m.lift);
  if(m.horn!==undefined)play(m.id,m.horn);
  if(Number.isInteger(m.dirt)&&m.dirt>=0&&m.dirt<=100&&p.level!==m.dirt){
   if(p.level==null){
    if(!m.dirt)return;
    window.__dirt.dress(p.body,null,true)
   }
   const u=p.body.userData.__dirt?.state?.u;
   if(u){u.value=m.dirt/100;p.level=m.dirt;window.__dirt.follow(p.body)}
  }
 }
 for(const k of ['mode.start','race.start'])net.on(k,begin);
 for(const k of ['room.left','room.closed','mode.result','race.result'])net.on(k,end);
 net.on('state',state=>{if(state!=='online')mute()});
 net.on('race.effects',receive);
 net.on('mode.event',m=>{if(m.raceId===raceId&&m.k==='left'){silence(m.id);peers.delete(m.id)}});
 return {register,lift,own:body=>{if(raceId)localBody=body},end,
  press(key,held){if(!available())return;activeHorn=held?key:null;send({horn:key})},
  release(){if(activeHorn)send({horn:null});activeHorn=null}
 }
}
