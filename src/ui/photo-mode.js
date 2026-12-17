// A separate camera and a retained copy of the last shot. Never serialize the HUD.
const photoMode=(()=>{
  const panel=document.createElement('section'),trigger=document.createElement('button');
  panel.id='photoStudio';panel.hidden=true;
  trigger.id='photoOpen';trigger.type='button';
  trigger.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg><kbd>P</kbd>';
  document.body.append(panel);
  const L=(ru,en)=>lang==='en'?en:ru;
  const camera3=new THREE.PerspectiveCamera(46,1,.08,1600);
  const spot=new THREE.DirectionalLight(0xffedd4,1);
  const target=new THREE.Vector3(),pan=new THREE.Vector3(),held=new Set(),pointers=new Map();
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  let view=null,active=false,stamp=0,yaw=0,tilt=0,zoom=0,panning=false,snap=false,captured=null,clean=false;
  const el=id=>panel.querySelector('#photo'+id);
  function attach(host){
    trigger.title=L('Фоторежим','Photo mode');
    const busy=Object.values(controlKeys).includes('KeyP');
    trigger.querySelector('kbd').hidden=busy;
    trigger.setAttribute('aria-label',trigger.title+(busy?'':' (P)'));
    host.append(trigger);
  }
  function reset(){
    pan.set(0,0,0);
    yaw=view.subject.getWorldDirection(new THREE.Vector3());
    yaw=Math.atan2(yaw.x,yaw.z)+.74;
    tilt=.25;zoom=view.subject.userData.hvd?12:8;
    el('Fov').value=46;el('Light').value=0;
    sync();
  }
  function sync(){
    el('Degrees').textContent=el('Fov').value+'°';
    el('Zoom').value=zoom;
    el('Distance').textContent=zoom.toFixed(1)+L(' м',' m');
  }
  function close(){
    if(!active)return;
    active=false;held.clear();pointers.clear();snap=false;captured=null;panel.hidden=true;
    document.body.classList.remove('photoActive');
    panel.replaceChildren();
    trigger.blur();
  }
  function hide(value){
    clean=value;panel.classList.toggle('clean',clean);
  }
  function status(text){if(active)el('Status').textContent=text}
  function save(){
    if(!captured)return;
    const copy=captured;
    const fail=()=>status(L('Не удалось сохранить. Кадр остался, нажми «Повторить».','Save failed. The shot is kept. Tap Retry.'));
    try{
      copy.toBlob(blob=>{
        if(!active||copy!==captured)return;
        if(!blob){fail();return}
        let url;
        try{
          url=URL.createObjectURL(blob);
          const a=document.createElement('a');
          a.download='Gonshchik-'+new Date().toISOString().replace(/[:.]/g,'-')+'.png';
          a.href=url;panel.append(a);a.click();a.remove();
          status(L('PNG готов. Если загрузка не началась, нажми «Повторить».','PNG ready. If the download did not start, tap Retry.'));
        }catch(e){fail()}
        finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),60000)}
      },'image/png');
    }catch(e){fail()}
  }
  function capture(){
    snap=false;
    try{
      const shot=document.createElement('canvas');
      shot.width=canvas.width;shot.height=canvas.height;
      shot.getContext('2d').drawImage(canvas,0,0);
      captured=shot;el('Retry').hidden=false;
      hide(false);save();
    }catch(e){hide(false);status(L('Не удалось снять кадр. Повтори снимок.','Could not capture. Try again.'))}
  }
  function open(){
    if(active||!view||!trigger.isConnected||trigger.parentElement.hidden||trigger.offsetWidth===0)return;
    active=true;stamp=performance.now();panning=false;hide(false);
    pressedKeys.clear();gas=brake=false;joy=0;
    const btn=(id,label)=>'<button type="button" id="photo'+id+'">'+label+'</button>';
    const range=(name,id,min,max,step)=>'<label>'+name+'<input id="photo'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"><output id="photo'+(id==='Zoom'?'Distance':'Degrees')+'"></output></label>';
    panel.innerHTML='<div id="photoDrag"></div><div class="phTop"><b>'+L('ФОТОРЕЖИМ','PHOTO MODE')+
      (view.online?' · '+L('Матч идёт','Match live'):'')+'</b>'+btn('Hide',L('Скрыть','Hide'))+btn('Exit',L('Выйти','Exit'))+'</div>'+
      '<div class="phTools"><div id="photoStatus" role="status">'+L('Веди пальцем для вращения. WASD и Q/E двигают камеру.','Drag to orbit. Move with WASD and Q/E.')+'</div>'+
      '<div class="phRanges">'+range(L('Угол','FOV'),'Fov',18,100,1)+range(L('Зум','Zoom'),'Zoom',1,60,.1)+
      '<label>'+L('Свет','Light')+'<input id="photoLight" type="range" min="0" max="3" step=".05"></label></div>'+
      '<div class="phRow">'+btn('Pan',L('Сдвиг','Pan'))+btn('Reset',L('Сброс','Reset'))+btn('Retry',L('Повторить','Retry'))+
      btn('Save',L('Снять PNG','Take PNG'))+'</div></div>';
    panel.hidden=false;document.body.classList.add('photoActive');
    el('Exit').onclick=close;
    el('Hide').onclick=()=>hide(true);
    el('Reset').onclick=reset;
    el('Retry').hidden=true;el('Retry').onclick=save;
    el('Save').onclick=()=>{snap=true};
    el('Pan').onclick=()=>{panning=!panning;el('Pan').setAttribute('aria-pressed',String(panning))};
    el('Fov').oninput=sync;
    el('Zoom').oninput=()=>{zoom=Number(el('Zoom').value);sync()};
    const drag=el('Drag');
    drag.oncontextmenu=e=>e.preventDefault();
    drag.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(.001*e.deltaY),1,60);sync()};
    const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
    drag.onpointerdown=e=>{
      drag.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,total:0,pan:panning||e.button===2||e.shiftKey});
    };
    drag.onpointermove=e=>{
      const p=pointers.get(e.pointerId);if(!p)return;
      const before=pointers.size===2?gap():0;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;
      p.x=e.clientX;p.y=e.clientY;p.total+=Math.hypot(dx,dy);
      if(before){zoom=clamp(zoom*before/Math.max(1,gap()),1,60);sync()}
      else if(p.pan)translate(-dx*zoom/500,dy*zoom/500,0);
      else{yaw-=dx*.007;tilt=clamp(tilt+dy*.006,-1.49,1.49)}
    };
    drag.onlostpointercapture=drag.onpointercancel=drag.onpointerup=e=>{
      if(clean&&pointers.get(e.pointerId)?.total<5)hide(false);
      pointers.delete(e.pointerId);
    };
    reset();
  }
  function translate(x,y,z){
    pan.x+=x*Math.cos(yaw)-z*Math.sin(yaw);
    pan.z-=x*Math.sin(yaw)+z*Math.cos(yaw);
    pan.y+=y;
  }
  function draw(){
    const {world,subject,external,base}=view;
    const now=performance.now(),d=Math.min(.08,(now-stamp)/1000)*Math.max(3,zoom*.85);stamp=now;
    const axis=(a,b)=>d*(Number(held.has('Key'+a))-Number(held.has('Key'+b)));
    translate(axis('D','A'),axis('E','Q'),axis('W','S'));
    subject.getWorldPosition(target);target.add(pan);target.y+=subject.userData.hvd?1.7:.92;
    camera3.position.setFromSphericalCoords(zoom,Math.PI/2-tilt,yaw).add(target);
    camera3.lookAt(target);camera3.aspect=innerWidth/Math.max(1,innerHeight);
    camera3.fov=Number(el('Fov').value);camera3.far=base.far;camera3.updateProjectionMatrix();
    const saved=[];
    function show(o,v){if(o&&o.visible!==v){saved.push([o,o.visible]);o.visible=v}}
    show(subject,true);show(external,true);show(base,false);
    spot.intensity=Number(el('Light').value);
    try{
      if(spot.intensity){
        spot.target.position.copy(target);
        spot.position.copy(camera3.position);spot.position.y+=5;spot.position.x+=3;
        world.add(spot,spot.target);
      }
      renderer.render(world,camera3);
      if(snap)capture();
    }finally{
      if(spot.parent)world.remove(spot,spot.target);
      for(const [o,v] of saved)o.visible=v;
    }
  }
  function render(world,base,subject,external,online){
    if(active&&view?.world!==world)close();
    view={world,base,subject,external,online};
    if(active)draw();else renderer.render(world,base);
  }
  function offline(){
    if(!active||view.online)return false;
    draw();return true;
  }
  function stop(){
    close();trigger.remove();view=null;
  }
  trigger.onclick=open;
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(!active){
      if(e.code!=='KeyP'||e.repeat||Object.values(controlKeys).includes(e.code)||e.target?.isContentEditable||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName)||document.querySelector('dialog[open]'))return;
      open();if(!active)return;
    }else if(!e.repeat){
      if(e.code==='Escape'||e.code==='KeyP')close();
      else if(e.code==='KeyH')hide(!clean);
      else if(e.code==='Space')snap=true;
      else held.add(e.code);
    }
    e.stopImmediatePropagation();
    if(!['Tab','Enter','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
  },true);
  window.addEventListener('keyup',e=>held.delete(e.code),true);
  window.addEventListener('blur',()=>held.clear());
  return {attach,render,offline,stop,close,get active(){return active}};
})();
