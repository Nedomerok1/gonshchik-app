// Публикует новую версию игры на сайт (и для автообновления приложения).
// node publish.js путь/к/gonshchik_vNNN.html   или   node publish.js папка   (берётся самый новый gonshchik_v*.html по дате)
// Потом: git add -A && git commit -m "игра vNNN" && git push  — через ~1 минуту сайт и приложения обновятся.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const arg = process.argv[2] || '.';
let src = arg;
if (fs.statSync(arg).isDirectory()) {
  const files = fs.readdirSync(arg).filter(f => /^gonshchik_v\d+.*\.html$/i.test(f)).map(f => path.join(arg, f))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  if (!files.length) { console.error('Не нашёл gonshchik_v*.html в ' + arg); process.exit(1); }
  src = files[0];
}
let html = fs.readFileSync(src, 'utf8');
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
if (!html.includes(CDN) && !html.includes('src="three.min.js"')) console.warn('ВНИМАНИЕ: ссылка на three.js r128 не найдена');
html = html.split(CDN).join('three.min.js');
const HEAD = '<link rel="manifest" href="manifest.webmanifest">'
  + '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">'
  + '<meta name="theme-color" content="#000000">'
  + '<meta name="mobile-web-app-capable" content="yes">'
  + '<meta name="apple-mobile-web-app-capable" content="yes">'
  + '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
  + '<meta name="apple-mobile-web-app-title" content="Гонщик">'
  + '<script>if((location.protocol==="https:"||location.hostname==="localhost")&&"serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});</script>';
if (!html.includes('rel="manifest"')) html = html.replace(/<head[^>]*>/i, m => m + HEAD);
const m = html.match(/GAME_BUILD\s*=\s*'v(\d+)'/) || path.basename(src).match(/v(\d+)/);
const build = m ? +m[1] : 0;
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
const sha256 = crypto.createHash('sha256').update(Buffer.from(html, 'utf8')).digest('hex');
fs.writeFileSync(path.join(__dirname, 'version.json'),
  JSON.stringify({ build, sha256, file: path.basename(src), published: new Date().toISOString() }, null, 1) + '\n');
console.log('Опубликовано: ' + path.basename(src) + ' (v' + build + ')');
