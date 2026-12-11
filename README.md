# Гонщик

- **Играть в браузере / на телефоне:** https://nedomerok1.github.io/gonshchik-app/
  (на телефоне: меню браузера → «Добавить на главный экран» — появится иконка «Гонщик»).
- **Windows-приложение:** https://github.com/Nedomerok1/gonshchik-app/releases/latest/download/Gonshchik-Setup.exe
  Игра в приложении обновляется сама: при запуске оно проверяет сайт и скачивает новую версию (~3 МБ).

## Выложить новую версию игры
    node publish.js путь/к/gonshchik_vNNN.html
    git add -A && git commit -m "игра vNNN" && git push
Через минуту-две обновятся сайт и все приложения.

## Пересобрать само приложение
Нужно только при изменениях в папке `app/` (оболочка). GitHub Actions соберёт установщик сам
при пуше в `app/`, или вручную: Actions → «Windows-приложение» → Run workflow.
Локально на Linux: `app/build.sh` (нужен `nsis`).

Сохранения приложения: `%APPDATA%\Gonshchik` (не удаляются при обновлении и удалении).
