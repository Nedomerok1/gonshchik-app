// Shared by room setup, voting and match startup, including on older servers.
const airportMaps=Object.freeze(['airport','pauberg']),cityOnly=Object.freeze(['pauberg']);
Object.defineProperty(NET,'freeMaps',{get:()=>!NET.serverInfo||NET.serverInfo.features?.includes('airport')?airportMaps:cityOnly});
NET.roomMaps=room=>{
 const maps=Array.isArray(room.maps)?room.maps:[];
 if(room.mode!=='free')return maps;
 return NET.freeMaps.filter(key=>maps.includes(key));
};
let leavingOldRide=false;
NET.acceptRide=message=>{
 if(message.mode!=='free'||NET.freeMaps.includes(message.map))return true;
 if(!leavingOldRide){
  leavingOldRide=true;
  NET.offerFreeMaps=true;
  NET.net.send({t:'room.leave'});
  toast(T('В этой комнате старая карта. Создай новый свободный заезд.','This room uses an old map. Start a new free ride.'),5000);
 }
 return false;
};
NET.lastFreeMap=()=>{
 try{return localStorage.getItem('gonshchikLastFreeMap')||null}catch{return null}
};
NET.rememberFreeMap=key=>{
 if(!NET.freeMaps.includes(key)||NET.lastFreeMap()===key)return;
 try{localStorage.setItem('gonshchikLastFreeMap',key)}catch{}
};
