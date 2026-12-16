// Text-only cells retain the same text node across frames and ranking changes.
function raceText(el,value){
 const text=String(value),first=el.firstChild;
 if(first&&first===el.lastChild&&first.nodeType===3){
  if(first.data!==text)first.data=text;
 }else if(first||text)el.textContent=text;
}
function raceSlots(box,count,build){
 while(box.childElementCount>count)box.lastElementChild.remove();
 while(box.childElementCount<count)box.append(build());
 return box.children;
}
function drawRunGoals(box,goals,stat,label){
 const rows=raceSlots(box,goals.length,()=>{
  const row=document.createElement('div');
  row.append(document.createElement('span'),document.createElement('b'));
  return row;
 });
 goals.forEach((g,i)=>{
  const row=rows[i],name=g.done?'gl ok':'gl';
  if(row.className!==name)row.className=name;
  raceText(row.firstElementChild,(g.done?'✅':'🎯')+' '+label(g));
  raceText(row.lastElementChild,g.done?'+'+g.rw:Math.min(g.need,Math.floor(g.d.get(stat)))+'/'+g.need);
 });
}
function drawTrackRows(box,racers,meters,finish=null,english=false){
 const rows=raceSlots(box,racers.length,()=>{
  const row=document.createElement('div'),left=document.createElement('span'),dot=document.createElement('span'),right=document.createElement('span');
  row.style.cssText='display:flex;justify-content:space-between;gap:8px';
  right.style.opacity='.75';
  dot.textContent='●';left.append(dot,document.createTextNode(''));
  row.append(left,right);return row;
 });
 racers.forEach((r,i)=>{
  const row=rows[i],left=row.firstElementChild,dot=left.firstElementChild;
  const gap=Math.round(r.d-meters),done=finish&&finish[r.id];
  const right=r.me?(done?'🏁':''):r.left?(english?'left':'вышел'):
   done?'🏁 '+done.time+(english?'s':' с'):finish&&!r.on?'⚠':(gap>0?'+':'')+gap;
  const color=r.me?0xffd45e:r.c;
  if(row._tint!==color){dot.style.color='#'+(color>>>0).toString(16).padStart(6,'0');row._tint=color}
  row.style.color=r.me?'#ffd45e':'';row.style.opacity=r.left&&!r.me?'.45':'';
  const name=' '+(i+1)+'. '+r.n;
  if(left.lastChild.data!==name)left.lastChild.data=name;
  raceText(row.lastElementChild,right);
 });
}
