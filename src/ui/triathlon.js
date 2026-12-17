// Room order is server-owned. Selecting an existing car exchanges its two slots.
function triMove(cars, index, id) {
  const next = cars.slice(), old = next.indexOf(id);
  if (old >= 0) next[old] = next[index];
  next[index] = id;
  return next;
}
function triNames(cars) {
  return cars.map(id => esc(API.carName(id))).join(' → ');
}
function triBox(room, me, host) {
  if (room.mode !== 'race' || room.map !== 'pauberg' || !srvHas('triathlon')) return '';
  const tri = room.tri, kind = tri?.kind || 'off', lobby = room.phase === 'lobby';
  const choices = [['off', T('Обычная гонка','Standard race')], ['random',T('Триатлон · общая случайная тройка','Triathlon · same random cars')], ['pick', T('Триатлон · своя тройка','Triathlon · individual choice')]];
  const options = (rows, val) => rows.map(([k,v]) => '<option value="'+esc(k)+'"'+(k===val?' selected':'')+'>'+esc(v)+'</option>').join('');
  const style = 'width:100%;min-width:0;background:#0b1a2b;color:white;padding:10px;border:1px solid #ffffff38;border-radius:10px;font-size:16px';
  let html = '<div class="mdBox"><label>'+T('Формат гонки','Race format')+'<select style="'+style+'" id="triMode"'+(host && lobby?'':' disabled')+'>'+options(choices,kind)+'</select></label>';
  if (tri) {
    html += '<p class="mdHint">'+T('Три участка на время. Машины выдаются без тюнинга, смена на воротах автоматическая.','Three timed legs. Stock cars switch automatically at the gates.')+'</p>';
    if (kind === 'pick' && me?.trio) {
      const cars = tri.ids.map(id => [id, API.carName(id)]);
      html += me.trio.map((id, i) => '<label style="display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center;margin:5px 0">'+(i+1)+'<select style="'+style+'" data-leg="'+i+'"'+(lobby?'':' disabled')+'>'+options(cars,id)+'</select></label>').join('');
    } else if (tri.common) html += '<strong>'+triNames(tri.common)+'</strong>';
  }
  return html + '</div>';
}
function triBind(me) {
  const mode = $('triMode');
  if (!mode) return;
  mode.onchange = () => NET.net.send({t:'room.tri',kind:mode.value});
  for (const sel of $('mdRoom').querySelectorAll('[data-leg]')) {
    sel.onchange = () => NET.net.send({t:'room.trio',cars:triMove(me.trio,Number(sel.dataset.leg),sel.value)});
  }
}
