# orlovdesign.ru — версия 2

Сайт-визитка Дмитрия Орлова: Product Designer & Art Director.

Принципы новой версии:
– простая: одна страница, 4–6 блоков
– понятная: за 10 секунд ясно, кто это, что умеет и как связаться
– без лишних и повторяющихся блоков: каждая мысль звучит один раз

## Структура

```
index.html             полная версия, RU (язык по умолчанию)
en/index.html          полная версия, EN
product/index.html     продуктовая версия, RU (noindex), открывается по прямой ссылке
en/product/index.html  продуктовая версия, EN (noindex)
css/style.css          стили и дизайн-токены темы «Линия», светлая/тёмная по системной
js/main.js             просмотрщик слайдов, переключатель RU/EN с якорем, шапка на телефоне
js/slides.js           данные просмотрщика (генерируется, руками не править)
assets/fonts/          JetBrains Mono 400/600 woff2, латиница и кириллица (OFL)
assets/img/            фото, og-картинка, логотип «Луч» (webp, есть варианты поменьше)
assets/cs/             обложки и слайды продуктовых кейсов (webp, обложки также -640 и -800)
assets/pf/             обложки и слайды графических работ (webp, обложки также -640 и -800)
assets/plugins/        скриншоты Figma-плагинов и превью шириной 120 px
assets/cv/             резюме в PDF
robots.txt             закрывает /product/ и /en/product/
sitemap.xml            / и /en/ с hreflang
CNAME                  домен orlovdesign.ru
.nojekyll              отключает Jekyll на GitHub Pages
```

Тексты всех четырёх страниц и `js/slides.js` собираются генератором `build_v2.py`. Он и внутренние документы (аудит, исследование, структура и тексты, отчёты QA, исходники резюме) лежат вне репозитория, чтобы не публиковаться: `/home/claude/work/project-docs/`, генератор и скрипт скриншотов в `project-docs/tools/`. Запуск: `python3 build_v2.py /путь/к/репозиторию`. Чтобы добавить скриншот второго плагина, допишите его в список `PLUGINS` генератора.

Слайды кейса c1 и c3-2 обезличены (названия обществ, поставщика и адреса почты заменены). Оригиналы лежат вне репозитория: `/home/claude/work/cs-originals/`.

## Публикация

Статика без сборки. GitHub Pages из ветки `main`, домен задан в `CNAME`, DNS в Cloudflare (поддомен digest.orlovdesign.ru не трогать).

Чтобы заменить текущий сайт в репозитории dimmme/orlovdesign:

```
git remote add origin https://github.com/dimmme/orlovdesign.git
git fetch origin
git push origin main --force-with-lease   # или через новую ветку и PR
```

Безопаснее сначала залить в ветку `v2`, проверить и потом слить в `main`.

## Локальный просмотр

```
python3 -m http.server 8000
```

и открыть http://localhost:8000
