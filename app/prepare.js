// Кладёт в приложение игру с сайта (../index.html, ../three.min.js, ../version.json) и ставит версию 1.<NNN>.0.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'game');
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'three.min.js', 'version.json']) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.copyFileSync(path.join(__dirname, 'build', 'icon.png'), path.join(out, 'icon.png'));
const v = JSON.parse(fs.readFileSync(path.join(out, 'version.json'), 'utf8'));
const pkgFile = path.join(__dirname, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
pkg.version = '1.' + v.build + '.0';
fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
console.log('Игра v' + v.build + ' -> приложение ' + pkg.version);
