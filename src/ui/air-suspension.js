// Distances are millimetres relative to the factory chassis. Keep the tyre contacts in model space.
function airTravel(body) {
  const data=body.userData, wheels=data.wheels||[], heavy=data.hvd;
  if (!wheels.length) return null;
  const hubs=new Set();
  for (const w of wheels) {
    let o=w.t||w.s;
    while(o&&o.parent!==body)o=o.parent;
    if(!o)return null;
    hubs.add(o);
  }
  const r=Math.min(...wheels.map(w=>w.r));
  if(!Number.isFinite(r)||r<=0)return null;
  const zs=[...hubs].map(o=>o.position.z);
  const span=Math.max(...zs)-Math.min(...zs);
  const factor=heavy?1.35:wheels.length<=3?.53:wheels.length>6?.36:1;
  const up=Math.min(270,Math.round(factor*(r*240+span*7)));
  const down=Math.min(120,Math.round(factor*r*120));
  return {hubs, low:-down, high:up, base:Math.round((data.stance||0)*1000)};
}
const airRide=(()=>{
  const rigs=new WeakMap(), moving=new Set();
  let mine=null,last=0;
  const button=document.createElement('button');
  button.type='button';button.id='rideLevel';
  button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5h18M3 19h18M5 12h14M9 9l3-3 3 3M9 15l3 3 3-3"/></svg><span></span>';
  const label=button.querySelector('span');
  function rig(body){
    if(!body)return null;
    if(rigs.has(body))return rigs.get(body);
    const range=airTravel(body);
    if(!range)return null;
    const state={...range,body,current:range.base,target:range.base,elapsed:0,offsets:new WeakMap()};
    rigs.set(body,state);
    return state;
  }
  function pose(s,value){
    const m=s.body, data=m.userData,delta=(value-s.current)/1000;
    s.current=value;
    data.stance=value/1000;
    if(data.hvd) {
      data.hvd.body.position.y+=delta;
      return;
    }
    // Garage styling may already have moved the shell. Always derive offsets from the original pose.
    const shift=(value-s.base)/1000;
    for(const part of m.children){
      if(s.hubs.has(part)||part.name==='hvGroundGlow'||part.isSprite)continue;
      const old=s.offsets.get(part)||0;
      part.position.y+=shift-old;
      s.offsets.set(part,shift);
    }
    if(s===mine&&window.__TX?.on&&__TX.drv?.parent===m.parent)__TX.drv.position.y+=delta;
  }
  function move(s,to){
    if(!s||to===s.target)return;
    s.from=s.current;s.target=to;s.elapsed=0;moving.add(s);
  }
  function frame(now){
    const dt=last?Math.max(0,Math.min(80,now-last)):0;
    last=now;
    for(const s of moving){
      s.elapsed+=dt;
      const t=Math.min(1,s.elapsed/520);
      pose(s,s.from+(s.target-s.from)*t*t*(3-2*t));
      if(t>=1)moving.delete(s);
    }
  }
  function text(){
    const value=mine.target;
    label.textContent=value===0?'0':(value>0?'+':'−')+Math.round(Math.abs(value)/10);
    const cm=(value/10).toLocaleString(lang==='en'?'en-US':'ru-RU');
    button.title=(lang==='en'?'Ride height · '+cm+' cm':'Клиренс · '+cm+' см')+
      (Object.values(controlKeys).includes('KeyJ')?'':' (J)');
    button.setAttribute('aria-label',button.title);
  }
  function change(){
    if(!mine||button.parentElement?.hidden)return;
    const options=[...new Set([mine.low,0,Math.round(mine.high/2),mine.high,mine.base])].sort((a,b)=>a-b);
    move(mine,options.find(v=>v>mine.target)??options[0]);
    text();window.__raceFx?.lift?.(mine.target);
  }
  button.onclick=change;
  function end(){
    if(mine){
      moving.delete(mine);pose(mine,mine.base);mine.target=mine.base;
      rigs.delete(mine.body);mine=null;
    }
    button.remove();
  }
  function begin(m,panel){
    end();mine=rig(m);
    if(!mine)return;
    panel.appendChild(button);text();
    window.__raceFx?.lift?.(mine.target);
  }
  function receive(body,mm){
    if(!Number.isInteger(mm)||mm < -120||mm > 270)return;
    const s=rig(body);
    if(s)move(s,mm);
  }
  return {begin,end,frame,change,receive,get target(){return mine?.target},get height(){return mine?.current}};
})();
