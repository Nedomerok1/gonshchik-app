// Keep the garage body outside the scene. Only server-confirmed progress changes a car.
function triLeg(cuts, passed) {
  return passed >= cuts[1] ? 2 : passed >= cuts[0] ? 1 : 0;
}
function triPrepare(N) {
  TX.D = TX.drv = null;
  N.models = N.trio.map(id => {
    const spec = allVehicleVariants.find(v => v.id === id);
    const body = garageModel(spec,id,{});
    body.userData.id=id;
    prepareRoadWheels(body);
    const holder=new THREE.Group();
    holder.add(body);
    const box=visBox(body);
    addDriver(body,spec);
    return {spec,holder,body,box};
  });
  TX.dist = 0;
  triLocal(N,N.race.i);
}
function triLocal(N, passed) {
  if (!N?.models) return;
  const i=triLeg(N.cuts,passed);
  if (N.leg === i) return;
  const old=N.models[N.leg], next=N.models[i];
  if (old) {
    roadSignals.end();
    pmesh.remove(old.holder);
  }
  N.leg=i;
  pmesh.add(next.holder);
  next.holder.visible=!TX.fpAtt;
  TX.cbb=next.box;
  carModel=next.body;
  S.spec=next.spec;
  S.vmax=Math.min(S.spec.maxSpeed,210)/3.6*(old ? S.rv||1 : 1);
  S.v=Math.min(S.v,S.vmax);
  if (old) {
    tireMarks.begin(TX.scene,tireContacts(carModel,carModel),.055);
    roadSignals.begin(carModel,()=>TX.on&&!S.mapOpen&&!S.paused&&!S.crashed&&!window.__txSet&&!TX.net?.over,hud.root);
    nFeed('🏁 '+(i+1)+'/3 · '+nAPI().carName(N.trio[i]),'#7dff9a');
    buildSpd();
  }
}
function triPeer(N,r,passed) {
  if (!r?.trio || r.left) return;
  const car=r.trio[triLeg(N.cuts,passed)];
  if (car===r.car) return;
  const next=nRemote({...r,car,done:passed,look:null});
  next.buf=r.buf;
  next.s=r.s;
  next.fin=r.fin;
  next.place=r.place;
  dropCityPeer(r);
  N.rem.set(r.id,next);
}
