// Local taxi dispatch. A parcel owns the single job slot until it is released.
function cargoPrice(maximum,seconds,limit,bumps,rough){
 const time=Math.min(1,Math.max(0,(seconds/limit-.55)/.45));
 const damage=Math.min(.45,bumps*.12+rough*.025);
 return Math.round(maximum*(1-.25*time-damage));
}
const courier=(()=>{
 let job=null,box=null,card=null,retry=0,skip=false,count=0;
 const t=(ru,en)=>lang==='en'?en:ru;
 function createBox(){
  const g=new THREE.Group();
  const add=(w,h,d,color,y)=>{
   const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color}));
   m.position.y=y;m.castShadow=true;g.add(m);
  };
  add(1.18,.97,.97,0xc47a32,.56);
  add(.18,1,.99,0xffd473,.57);
  add(1.2,.13,.99,0xffd473,.68);
  add(.39,.22,1,0xfff7e3,.34);
  return g;
 }
 function clear(){
  if(job&&S.phase==='cargoOffer')S.lock=false;
  if(box){TX.scene?.remove(box);box.visible=false}
  card?.remove();card=null;
  job=null;retry=0;
 }
 function reset(){clear();count=0;skip=false}
 function dispatch(pick){
  if(TX.net||S.free||S.giants||S.pass||job||!TX.on||S.crashed)return false;
  if(retry>0)return false;
  if(skip){skip=false;return false}
  if(++count<3&&Math.random()>=.3)return false;
  const dest=TX.lms.map(l=>({name:l.name,T:l.T,len:route(pick.x,pick.z,l.T).len})).filter(p=>p.len>=380&&p.len<=1500);
  if(!dest.length)return false;
  const to=dest[Math.floor(Math.random()*dest.length)];
  const kinds=[t('Хрупкая посылка','Fragile parcel'),t('Документы','Documents'),t('Запчасти','Spare parts')];
  const kind=kinds[Math.floor(Math.random()*kinds.length)];
  const limit=Math.ceil(to.len/8.6+18),base=Math.round(Math.round(30+to.len*.4)*1.5),boost=coinBoost();
  const maximum=base+Math.floor((bonusRemainder+base*Math.round((boost-1)*10000))/10000);
  const current=job={kind,pick,to,limit,base,boost,maximum,bumps:0,rough:0,cool:0,run:S.run};
  count=0;S.pick=S.drop=null;S.phase='cargoOffer';S.lock=true;S.route=null;S.routeT=0;
  engine(0,false);say(null);hud.state.textContent=t('Предложение доставки','Delivery offer');
  card=document.createElement('div');card.id='txOffer';card.setAttribute('role','dialog');
  card.setAttribute('aria-label',hud.state.textContent);
  card.innerHTML='<b>📦 '+kind+'</b><div id="txCargoPlace"></div><strong>'+
   t('До ','Up to ')+maximum+' 💰 · '+limit+t(' с',' s')+'</strong><small>'+
   t('Таймер запустится после погрузки. За удары, резкие манёвры и задержку платят меньше.','The clock starts at pickup. Impacts, hard turns and delays reduce the fare.')+
   '</small><div><button id="txSkipCargo">'+t('Пассажир','Passenger')+'</button><button id="txTakeCargo">'+t('Принять','Accept')+'</button></div>';
  hud.root.append(card);
  document.getElementById('txCargoPlace').textContent=to.name+' · '+Math.round(to.len)+t(' м',' m');
  document.getElementById('txSkipCargo').onclick=()=>cancel(current);
  document.getElementById('txTakeCargo').onclick=()=>{
   if(job!==current||S.phase!=='cargoOffer'||S.paused||S.crashed||S.mapOpen)return;
   card.remove();card=null;S.lock=false;S.phase='cargoPickup';
   box ||= createBox();box.visible=true;
   box.position.set(pick.px,0,pick.pz);box.rotation.y=pick.face;TX.scene.add(box);
   hud.state.textContent='📦 '+t('Забери груз у зелёной метки','Collect at the green marker');
   hud.toast(t('Отмена заказа доступна на карте','Cancel the job on the map'));
  };
  return true;
 }
 function release(current,message){
  if(!job||job!==current||current.run!==S.run)return false;
  clear();S.lock=false;S.phase='free';S.timer=S.elapsed=0;S.route=null;S.routeT=0;
  hud.state.textContent=message;
  retry=2.8;skip=true;
  return true;
 }
 function cancel(current=job){
  if(current&&release(current,t('Ищем пассажира','Finding a passenger'))){
   if(S.mapOpen)openMap(false);
   hud.toast(t('Заказ отменён без оплаты','Cancelled without payment'));
  }
 }
 function bump(){
  if(job&&S.phase==='cargoDelivery'&&job.cool<=0){
   job.bumps++;job.cool=1.6;
   hud.toast(t('Удар снизил оплату','Impact reduced the fare'));
  }
 }
 function finish(current){
  if(!job||current!==job||S.phase!=='cargoDelivery'||S.crashed||S.timer<=0||TX.net)return;
  const fare=cargoPrice(job.base,S.elapsed,job.limit,job.bumps,job.rough);
  const stars=fare>=job.base*.9?3:fare>=job.base*.65?2:1;
  if(!release(current,t('Посылка доставлена','Parcel delivered')))return;
  const pay=tunedCoins(fare,current.boost);
  const credit=Math.min(pay,Math.max(0,99999999-coins));
  coins+=credit;S.earned+=credit;S.stars+=stars;S.rides++;
  updateCoins();
  const log=stats();
  try{localStorage.setItem('gonshchikTaxiStats',JSON.stringify({...log,rides:(log.rides||0)+1,best:Math.max(log.best||0,S.rides),coins:(log.coins||0)+credit}))}catch(e){}
  try{coinSound()}catch(e){}
  hud.res.innerHTML='<div class="st"><b>'+'★'.repeat(stars)+'</b></div><div class="ln">'+current.kind+' · '+t('ударов ','impacts ')+current.bumps+'</div><div class="tot">+'+credit+' 💰</div>';
  hud.res.style.display='block';clearTimeout(hud.res._t);
  hud.res._t=setTimeout(()=>hud.res.style.display='none',2500);
 }
 function tick(dt){
  if(TX.net||!TX.on||S.giants||S.free||S.crashed||S.paused||S.mapOpen)return;
  if(retry>0){retry=Math.max(0,retry-dt);if(!retry&&S.phase==='free')newPickup();return}
  if(!job||job.run!==S.run||(S.phase!=='cargoPickup'&&S.phase!=='cargoDelivery'))return;
  const pick=S.phase==='cargoPickup',p=pick?job.pick:job.to.T;
  const stopped=Math.abs(S.v)<1.4&&Math.hypot(S.x-p.x,S.z-p.z)<7.5;
  if(pick){
   if(stopped){
    TX.scene.remove(box);box.visible=false;
    S.phase='cargoDelivery';S.elapsed=0;S.timer=S.tlim=job.limit;S.route=null;S.routeT=0;
    hud.state.textContent='📦 '+job.kind+' → '+job.to.name;
   }
   return;
  }
  S.elapsed+=dt;S.timer=job.limit-S.elapsed;job.cool-=dt;
  if(Math.abs(S.v)>16&&(Math.abs(S.steer)>.72||S.inB))job.rough+=dt;
  if(S.timer<=0){release(job,t('Время вышло. Доставка не оплачена','Time expired. No payment'));return}
  if(stopped)finish(job);
 }
 function map(){
  const b=document.getElementById('txCancelCargo'),current=job;
  b.hidden=!current;
  b.textContent=t('ОТМЕНИТЬ ЗАКАЗ','CANCEL JOB');
  b.onclick=()=>cancel(current);
 }
 function overlay(){if(card)card.hidden=!!(S.mapOpen||S.paused)}
 function goal(){return job?(S.phase==='cargoPickup'?job.pick:S.phase==='cargoDelivery'?job.to.T:null):null}
 return {dispatch,tick,reset,clear,bump,map,overlay,goal,get busy(){return !!job||retry>0},get taking(){return S.phase==='cargoPickup'}};
})();
