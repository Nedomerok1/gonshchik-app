#!/usr/bin/env bash
# Сборка установщика на Linux без wine: electron-builder делает папку, makensis — установщик.
# Нужно: node 20+, makensis (apt install nsis). Игру берёт из корня репозитория (сначала node publish.js ...).
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm ci
node prepare.js
V=$(node -p "require('./package.json').version")
rm -rf dist
npx electron-builder --win dir --x64 --publish never
makensis -V2 -DVERSION="$V" installer.nsi
cp "dist/Gonshchik-Setup-$V.exe" dist/Gonshchik-Setup.exe
ls -la dist/*.exe
