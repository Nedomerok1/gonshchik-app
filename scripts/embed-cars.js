// Keep the downloadable HTML self-contained while editing car bodies and UI separately.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const file = path.join(root, 'index.html');
let html = fs.readFileSync(file, 'utf8');
for (const folder of ['src/cars', 'src/ui', 'src/multiplayer'])
for (const name of fs.readdirSync(path.join(root, folder)).filter(n => n.endsWith('.js'))) {
  const moduleName = folder + '/' + name;
  const open = ' // <' + moduleName + '>\n', close = ' // </' + moduleName + '>';
  const from = html.indexOf(open), to = html.indexOf(close);
  if (from < 0 || to < from || from !== html.lastIndexOf(open) || to !== html.lastIndexOf(close)) {
    throw Error('Expected one pair of HTML markers for ' + moduleName);
  }
  const code = fs.readFileSync(path.join(root, moduleName), 'utf8');
  if (!code.endsWith('\n')) throw Error('Missing final newline in ' + name);
  html = html.slice(0, from + open.length) + code + html.slice(to);
}
fs.writeFileSync(file, html);
