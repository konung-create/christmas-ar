# IURLES Technology · Christmas AR 0.1.0

Локальная тестовая версия для Android и Redmi 13. Для работы нужны современный браузер с WebGL, разрешение на камеру и HTTPS или localhost. Распознавание одной плоской цели выполняется в браузере. ARCore, платные API, серверная обработка, запись видео и микрофон не используются.

## Запуск

В каталоге репозитория с Node.js 24 и npm 11 выполните

```sh
npm ci
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Откройте http://127.0.0.1:4173/ на компьютере. Архив dist содержит статические файлы. Открытие index.html двойным щелчком не поддерживается. Для разработки есть `npm run dev`. Подключение телефона без публикации описано в [TESTING.md](TESTING.md).

При открытии показываются аналоговые часы с местным временем. «Включить камеру» запрашивает заднюю камеру. Наведите её на [рисунок](public/marker.png), напечатанный через [макет A4](public/print.html). Скрытие цели убирает часы и куб, повторное наведение возвращает их. Кнопка FPS показывает частоту отрисовки, состояние, время, разрешение камеры и число треугольников. Остановка или уход со страницы освобождает камеру.

## Воспроизводимость

MindAR 1.2.5, Three.js 0.160.0, Vite 6.4.6 и Playwright Core 1.56.1 закреплены в package.json и package-lock.json. Транзитивный canvas заменён через overrides на 3.2.0 для исключения старой цепочки node-pre-gyp. Нативный Node Canvas не используется. Скрипты установки отключены через .npmrc. Компиляция и тест работают в Chromium.

```sh
npx playwright-core install chromium --only-shell
npm run smoke
```

Браузерный тест запускают после сборки. Для изменения цели отредактируйте scripts/art.js, выполните `npm run marker`, затем пересоберите приложение. Генератор создаёт PNG 1800×1800 и компилирует копию 900×900 в public/targets.mind. Храните оба файла вместе. После замены рисунка перепечатайте цель. Для обычной установки перекомпиляция не нужна.

## Устройство

- [Пример MindAR](https://github.com/hiukim/mind-ar-js/blob/master/examples/image-tracking/three.html) и [адаптер Three.js](https://github.com/hiukim/mind-ar-js/blob/master/src/image-target/three.js) послужили основой привязки модели. src/tracking.js использует Controller, матрицу позы и нормализацию по ширине цели. src/main.js согласует камеру с object-fit: cover и управляет жизненным циклом.
- [Официальный куб Three.js](https://github.com/mrdoob/three.js/blob/r160/examples/webgl_geometry_cube.html) послужил основой сцены. src/model.js создаёт объёмный корпус, обод, циферблат, стрелки и куб. src/time.js рассчитывает углы по Date.
- Для экономии ресурсов ограничены число целей, плотность пикселей (до 1,5), площадь буфера (около 0,95 Мп) и отрисовка (около 30 FPS). Сглаживание и тени отключены. Запрос камеры ориентирован на 640×480 при 24 кадрах/с. Браузер выбирает доступный формат. Распознавание работает отдельно от частоты рендера.
- События targetfound и targetlost на #stage и группа anchor оставляют точки подключения для [дальнейшей разработки](ROADMAP.md).

## GitHub Pages

В GitHub Desktop выберите локальный репозиторий christmas-ar и ветку main. Для первого размещения используйте Publish repository в личном аккаунте и снимите Keep this code private. При дальнейших обновлениях отправляйте коммиты кнопкой Push origin.

В GitHub → Settings → Pages → Build and deployment выберите GitHub Actions. Если первая отправка произошла до настройки Pages, запустите Actions → Christmas AR Pages → Run workflow → main. Проверьте Enforce HTTPS. При каждом push в main workflow устанавливает зависимости, проверяет стрелки, собирает dist и публикует его. В конце проверяет по HTTPS главную страницу, PNG, страницу печати, лицензии и размер targets.mind. Ссылки доступны в сводке успешного запуска.

Vite использует относительную базу ./ для размещения в подкаталоге. Браузерный тест запускает сборку под /christmas-ar/ и проверяет ответ сервера для targets.mind. См. [GitHub Desktop](https://docs.github.com/en/desktop/adding-and-cloning-repositories/adding-an-existing-project-to-github-using-github-desktop) и [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Ограничения

Сборка выдаёт предупреждение о размере модуля MindAR (около 1,76 МБ до gzip). Модуль и цель загружаются по запросу камеры. Первый запуск может занять время. Смена формата видеопотока при повороте требует повторного запуска камеры. Точность, энергопотребление и скорость на Redmi 13 ещё не измерены. [Лицензии](LICENSES.md).
