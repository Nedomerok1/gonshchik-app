// Только для Windows-приложения: выход по Esc в главном меню и кнопка «Выйти» под меню.
// В браузере и на телефоне этого нет (там игра — обычный сайт/HTML).
const { ipcRenderer } = require('electron');

function quitApp() { ipcRenderer.send('gonshchik-quit'); }
const $ = id => document.getElementById(id);
const isEn = () => { try { return localStorage.getItem('gonshchikLang') === 'en'; } catch (e) { return false; } };
const T = (ru, en) => (isEn() ? en : ru);

let dlg = null;
function closeDlg() { if (dlg) { dlg.remove(); dlg = null; } }
function askQuit() {
  if (dlg) return;
  dlg = document.createElement('div');
  dlg.id = 'gqQuit';
  dlg.innerHTML =
    '<div class="gqBox"><div class="gqT">' + T('Вы точно хотите выйти?', 'Are you sure you want to quit?') + '</div>' +
    '<div class="gqBtns"><button class="gqYes">' + T('ВЫЙТИ', 'QUIT') + '</button>' +
    '<button class="gqNo">' + T('ОТМЕНА', 'CANCEL') + '</button></div></div>';
  dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
  dlg.querySelector('.gqYes').onclick = quitApp;
  dlg.querySelector('.gqNo').onclick = closeDlg;
  document.body.appendChild(dlg);
  dlg.querySelector('.gqNo').focus();
}

// Главное меню открыто и ничем не закрыто?
function mainMenuOpen() {
  const page = document.querySelector('.page.active');
  if (!page || page.id !== 'mainPage') return false;
  const b = $('play');
  if (!b) return false;
  const r = b.getBoundingClientRect();
  if (!r.width || !r.height) return false;
  const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return !!el && page.contains(el);
}

// Esc: проверяем до того, как игра обработает клавишу (в гонке Esc — пауза, в разделах — «назад»).
window.addEventListener('keydown', e => {
  if (dlg) {
    if (e.key === 'Escape') { closeDlg(); e.preventDefault(); e.stopImmediatePropagation(); }
    else if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') { e.stopImmediatePropagation(); }
    else e.stopImmediatePropagation(); // Enter/пробел нажимают кнопку в фокусе (по умолчанию — «Отмена»)
    return;
  }
  if (e.key !== 'Escape' || e.repeat) return;
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  if (mainMenuOpen()) { e.preventDefault(); e.stopImmediatePropagation(); askQuit(); }
}, true);

const CSS = `
#menu #gqExit,#gqExit{display:block!important;margin:12px auto 0!important;padding:6px 22px!important;min-height:0!important;height:auto!important;
 width:auto!important;background:transparent!important;background-image:none!important;border:1px solid rgba(255,255,255,.2)!important;
 border-radius:10px!important;color:rgba(255,255,255,.55)!important;font-size:13px!important;font-weight:700!important;letter-spacing:2px!important;
 box-shadow:none!important;text-shadow:none!important;transform:none!important;cursor:pointer;grid-column:1/-1;
 transition:background-color .15s,color .15s,border-color .15s,box-shadow .15s!important}
#menu #gqExit:hover,#menu #gqExit:focus-visible,#gqExit:hover{background:rgba(229,35,58,.9)!important;background-image:none!important;
 border-color:#ff4d5e!important;color:#fff!important;box-shadow:0 0 14px rgba(255,50,70,.85),0 0 32px rgba(255,50,70,.5)!important;outline:none!important}
#gqQuit{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:rgba(0,0,0,.6);backdrop-filter:blur(3px)}
#gqQuit .gqBox{background:linear-gradient(180deg,#132338,#0b1624);border:2px solid #29d3ff;border-radius:16px;
 padding:22px 26px;min-width:300px;text-align:center;color:#fff;box-shadow:0 10px 40px rgba(0,0,0,.7)}
#gqQuit .gqT{font-weight:800;font-size:20px;margin-bottom:18px}
#gqQuit .gqBtns{display:flex;gap:12px;justify-content:center}
#gqQuit button{min-width:110px;padding:10px 16px;border-radius:10px;border:0;font-weight:800;font-size:15px;letter-spacing:1px;cursor:pointer}
#gqQuit .gqYes{background:#e52b40;color:#fff}#gqQuit .gqYes:hover{box-shadow:0 0 16px rgba(255,50,70,.8)}
#gqQuit .gqNo{background:#2a3a4f;color:#fff}#gqQuit .gqNo:hover{background:#3a4d66}`;

function ensureButton() {
  const page = $('mainPage');
  if (!page || $('gqExit')) return;
  const b = document.createElement('button');
  b.id = 'gqExit';
  b.type = 'button';
  b.textContent = T('ВЫЙТИ', 'QUIT');
  b.onclick = e => { e.stopPropagation(); askQuit(); };
  page.appendChild(b);
}

window.addEventListener('DOMContentLoaded', () => {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  ensureButton();
  // меню может перерисовываться — возвращаем кнопку и обновляем язык
  new MutationObserver(() => {
    ensureButton();
    const b = $('gqExit'); if (b) { const t = T('ВЫЙТИ', 'QUIT'); if (b.textContent !== t) b.textContent = t; }
  }).observe(document.body, { childList: true, subtree: true });
});
