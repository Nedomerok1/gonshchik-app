// The layout and damage use the same indices for the lifetime of a match.
// An older server sends neither field. Keep offline physics in that case.
function arenaDamageValid(values,n){
 return Array.isArray(values)&&values.length===n&&
  values.every(v=>Number.isInteger(v)&&v>=0&&v<=1000)
}
function arenaLayout(m){
 const rows=m.arenaRows;
 if(!Array.isArray(rows)||rows.length!==14||!arenaDamageValid(m.crush,rows.length))return null;
 if(!rows.every(r=>Array.isArray(r)&&(r.length===2||r.length===3&&r[2]===1)&&
    Number.isFinite(r[0])&&Math.abs(r[0])<=68&&Number.isFinite(r[1])&&Math.abs(r[1])<=48))return null;
 return rows.map(([x,z,turn])=>[x,z,turn?Math.PI/2:0])
}
function arenaCarShape(k){
 k.h=k.h0*(1-.62*k.crushed);
 if(k.m){k.m.scale.y=k.h/k.h0;k.m.rotation.z=Math.sin(k.x)*.06*k.crushed}
}
function arenaContact(c,k){
 const dx=Math.abs(c.x-k.x),dz=Math.abs(c.z-k.z);
 return (k.sw?dz:dx)<1.9&&(k.sw?dx:dz)<2.9&&c.y>k.h*.55
}
function applyArenaFleet(session,cars,m,initial=false){
 if(!session?.fleet||session.id!==m.raceId||!arenaDamageValid(m.crush,cars.length))return false;
 cars.forEach((k,i)=>{
  const value=m.crush[i]/1000;
  if(value<=k.crushed)return;
  k.crushed=value;
  arenaCarShape(k);
  if(value>.5&&!k.scored){
   k.scored=1;
   if(!initial&&!session.spec&&session.driver&&arenaContact(session.driver,k)&&
      session.driver.st.crush&&!session.driver.air)session.crushSound=true
  }
 });
 return true
}
