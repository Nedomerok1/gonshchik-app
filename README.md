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

## Откат ледовой арены

На GitHub сохранены теги `rollback-before-ice-v313` для игры и `rollback-before-ice-v2.7.1` для gonshchik-server.
Чтобы вернуть v313 сразу после выпуска v314, опубликуйте прежний клиент с новым номером сборки. Windows скачивает только более новые сборки.

    git show rollback-before-ice-v313:index.html | sed 's/v313/v315/g' > /tmp/gonshchik_v315.html
    node publish.js /tmp/gonshchik_v315.html
    git add index.html version.json
    git commit -m "v315 — возврат к игровому коду v313"
    git push origin main

Если уже опубликована v315 или более поздняя сборка, замените v315 в командах следующим свободным номером.
На сервере восстановите содержимое его тега отдельным коммитом в main.

## «На краю» · v322

В меню «Онлайн» выберите «На краю». В своей комнате можно выбрать 2 или 3 места и заполнить свободные места ботами. Удерживайте газ, объезжайте красные зоны и пройдите 30 испытаний. Через 15 секунд неподвижности появится предупреждение. Если простоять больше 20 секунд, существо утащит машину. После удара о препятствие отсчёт начнётся с окончания ремонта.

Для отката клиента сразу после v322 выполните в gonshchik-app следующие команды. Если v323 уже занята, подставьте следующий свободный номер во все команды.

    git fetch origin --tags
    git show rollback-before-cliff-v321:index.html | sed 's/v321/v323/g' > /tmp/gonshchik_v323.html
    node publish.js /tmp/gonshchik_v323.html
    git add index.html version.json
    git commit -m "v323 — возврат к игровому коду v321"
    git push origin main

Сервер 2.9.0 совместим с v321. Если нужно откатить и сервер, в gonshchik-server выполните `git revert --no-edit 4246e23` и `git push origin main`. Исходное состояние сохранено в теге `rollback-before-cliff-v2.8.3`.
