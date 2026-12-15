# sloyka

## 4.2.0

### Minor Changes

- 1dacb96: Пять сценариев теперь закрываются публичным API, без своих тегов и исключений в `sloyka.allow.json`:
  
  - **`FileInput`** — всё поле стало зоной сброса файлов. Во время перетаскивания у поля есть рамка (класс `sl-field--drop`). Сброшенные файлы уходят с формой. Если в одиночное поле сбросить несколько файлов, появится ошибка, а прежний выбор сохранится. Отключённое поле, в том числе внутри отключённого `Fieldset`, сброс игнорирует. Новый prop `onDrop(files, accepted)` — для журнала событий. Под полем есть живой статус (`role="status"`): в нём имена выбранных файлов или ошибка сброса. Нативный вариант — скрипт `file-input.js` и событие `sl-file-drop`.
  - **`Select`** с `multiple` — выбор нескольких значений. `value` и `defaultValue` принимают список. Каждое значение отправляется отдельно под одним `name`. Третий аргумент `onChange` — список выбранных значений.
  - **`Fieldset`** (новый, группа 02) — группа полей с названием `legend` или `aria-label`. `disabled` отключает все вложенные поля, кнопки и выбор файла, и они не уходят с формой.
  - **`Section`** (новый, группа 15) — именованный раздел: `id` для ссылок `#id`, `label` или `aria-labelledby`, `measure` (атрибут `data-measure`), `role="log"`, `focusable`. Обработчики указателя, нажатия и прокрутки, `ref` на элемент.
  - **`sloyka-check`** теперь советует замены: `<fieldset>`/`<legend>` → `Fieldset`, `<section>` → `Section`, `<output>` → `FileInput`.
- 94da060: Sloyka работает в старых браузерах: Chrome, Edge, Яндекс Браузер и Opera 88+, Firefox 84+, Safari 14.1+ (iOS 14.5+). Раньше на стенде или рабочем месте со старым браузером страница оставалась без стилей.
  
  - `dist/styles.css` (`sloyka/styles.css`) собирается без каскадных слоёв `@layer`, порядок правил прежний. В новых браузерах вид не меняется: все нативные страницы совпадают с прежней сборкой пиксель в пиксель.
  - Новые CSS-возможности получили запасные варианты:
    - `color-mix` подключается через `@supports`, а в старых браузерах вместо него ровный цвет;
    - у `dvh` есть запасной `vh`;
    - `translate`/`scale`/`rotate` заменены на `transform`;
    - правила с `:has()` и `:focus-visible` вынесены отдельно.
  - React-модули собираются под те же версии (`build.target`). Версии для сборки сайта — в новом `sloyka/browsers`: `build: { target: esbuildTargets(), cssTarget: esbuildTargets() }`.
  - Раскладка в старых браузерах не зависит от `@container`, `:has()` и `dvh`:
    - у каждого `@container` в `dist/styles.css` есть запасной `@media` по ширине окна;
    - `dvh` подключается через `@supports`, поэтому минификатор сайта не выбросит запасной `vh`;
    - подвал каркаса раскладывается по атрибуту `data-footer`, его ставит `Shell`.
  - Фокус поля в старых браузерах — рамка и обводка цвета фокуса.
  - `sloyka-check` сам создаёт `sloyka-report.md`, если есть нарушения, исключения или ошибки. Это отчёт для разработчика библиотеки: чего не хватает в Sloyka и что исправить в проекте. Его можно отключить (`--no-report`) или положить в другое место (`--report файл`).
  - `npm run test:compat` проверяет готовый пакет в Chromium 92 (движок Chrome и Edge 92), Firefox 91 и в новых браузерах. Проверяются обе темы и ширины 320–1440. При провале создаётся `compat-results/compat-report.md`, а CI не пускает выпуск.
  - Модальное окно и подтверждение открываются и в браузере без `<dialog>` (Safari до 15.4): поверх страницы, с затемнением, закрываются по Esc.
  - Шаблоны темы из «Мой шаблон» теперь без `@layer`: подключайте их после стилей библиотеки, как и раньше.
  
  **Нужно поправить в сайтах:**
  - Если вы подключали файлы `components/<имя>/<имя>.css` или `index.css` по отдельности, они по-прежнему со слоями и работают только в новых браузерах. Для старых подключайте `dist/styles.css`.
  - Свои стили сайта переопределяют Sloyka, если они подключены после неё и их селектор не слабее, как в обычном CSS.
  - Шаблоны темы, сохранённые раньше, пересохраните в «Мой шаблон».
  - `Stats` на телефоне: текст уменьшается вместе с шириной экрана (`clamp` от `vw`), сумма не переносится, подписи не вылезают за свою ячейку — на 320 px строка цифр больше не наезжает друг на друга. На экранах от 768 px вид прежний.
  - `Topbar` на телефоне: вместе с заголовком прячется и разделитель — рядом с логотипом больше не остаётся одинокой черты.

### Patch Changes

- 1dacb96: В пакете появился `docs/FAQ.md` — вопросы и ответы для пользователей библиотеки: что такое Sloyka, зачем она нужна, как установить и подключить (React и HTML + CSS), как проверять, обновляться и что делать при частых проблемах.

<!-- release-notes:start -->

### Что нового и где лежит

#### Добавлено

- **Fieldset** (02 · Поля ввода) — `import { Fieldset } from 'sloyka'` · `components/field/Field.tsx` · Storybook: `компоненты-02-·-поля-ввода--default`
- **Section** (15 · Заголовок страницы и панель фильтров) — `import { Section } from 'sloyka'` · `components/page/Section.tsx` · Storybook: `компоненты-15-·-заголовок-страницы-и-панель-фильтров--default`

#### Изменено

- **FileInput** (02): новый проп `onDrop`
- **Select** (02): `defaultValue` — тип `string` → `string | string[]`
- **Select** (02): новый проп `multiple`
- **Select** (02): `value` — тип `string` → `string | string[]`

#### Удалено

Ничего.

#### Нужно поправить в сайтах

Ничего: обновление без правок. После обновления запустите `npx sloyka-check src`.

<!-- release-notes:end -->

## 4.1.1

### Patch Changes

- 76f5325: Боковое меню на планшете (рейл, 768–1199 px): подписи пунктов в одну строку с многоточием вместо переноса посреди слова. То же для текста любого компонента, положенного в меню, — ничего не выходит за край. Заголовок `Nav.Group` в каркасе `Shell` на планшете тоже показан как рейл.
- 76f5325: Тема переключалась «через раз», если в React-приложении вместе с `ThemeToggle` был подключён нативный `theme.js`: оба переключали тему на один щелчок. Теперь `theme.js` пропускает щелчок, уже обработанный React-кнопкой.

<!-- release-notes:start -->

### Что нового и где лежит

#### Добавлено

Ничего.

#### Изменено

Ничего.

#### Удалено

Ничего.

#### Нужно поправить в сайтах

Ничего: обновление без правок. После обновления запустите `npx sloyka-check src`.

<!-- release-notes:end -->

## 4.1.0

### Minor Changes

- 302bec9: Графики: 8 цветов серий вместо 3 (`--sl-viz-1…8`; раньше с четвёртой серии всё было серым) и пять палитр на выбор — основная, `calm`, `contrast` (для нарушений цветового зрения), `vivid`, `mono`. Выбор: `<ThemeProvider palette="calm">` или атрибут `data-palette` на `<html>`. Светлый и тёмный вариант подставляются сами.
- 302bec9: FileInput — поле загрузки файла (группа 02 · Поля ввода): настоящий `<input type="file">` с подписью, пояснением и ошибкой; `accept`, `multiple`, `required`, `disabled`, `onChange(files)`. Работает без JS, с клавиатуры и перетаскиванием. Нативный вариант — `components/field/field.html`.
- 302bec9: Nav.Group — сворачиваемая группа пунктов бокового меню (`title`, `icon`, `defaultOpen`). Работает без JS (`<details>`), с клавиатуры; группа с текущим пунктом раскрыта сама. На телефоне заголовок группы не закрывает меню, выбор пункта — закрывает. Нативный вариант — `components/nav/nav.html`.
- 302bec9: Table: сортировка колонок ссылками. У колонки `sortHref` — заголовок становится ссылкой; проп `sort={{ key, direction: 'ascending' | 'descending' }}` отмечает текущую колонку (`aria-sort`, стрелка). На телефоне над карточками появляется строка «Сортировка:» с теми же ссылками. Работает без JS, нативный вариант — `components/table/table.html`.

<!-- release-notes:start -->

### Что нового и где лежит

#### Добавлено

- **FileInput** (02 · Поля ввода) — `import { FileInput } from 'sloyka'` · `components/field/Field.tsx` · Storybook: `компоненты-02-·-поля-ввода--default`
- **HiddenField** (02 · Поля ввода) — `import { HiddenField } from 'sloyka'` · `components/field/Field.tsx` · Storybook: `компоненты-02-·-поля-ввода--default`
- **Nav.Group** (24 · Боковое меню: полное и рейл) — `import { Nav } from 'sloyka'` · `components/nav/Nav.tsx` · Storybook: `компоненты-24-·-боковое-меню-полное-и-рейл--default`

#### Изменено

- **Form** (00): новый проп `encType` (application/x-www-form-urlencoded · multipart/form-data · text/plain)
- **ThemeProvider** (00): новый проп `palette` (base · calm · contrast · vivid · mono)
- **Field** (02): новый проп `max`
- **Field** (02): новый проп `min`
- **Field** (02): новый проп `step`
- **Field** (02): `type` — новые значения `date`, `datetime-local`
- **Checkbox** (03): новый проп `value`
- **Card** (06): новый проп `id`
- **Card** (06): внутрь можно — Card.Head, Card.Foot, KeyValue, Metric, Table, Button, ButtonGroup, Field, HiddenField, FileInput, Search, Select, Textarea, Compose, Segmented, Switch, Checkbox, Radio, RadioGroup, Tag, Count, Chip, Status, StatusPill, Text, Stack, Grid, Link, Image (было — Card.Head, Card.Foot, KeyValue, Metric, Table, Button, ButtonGroup, Field, Search, Select, Textarea, Compose, Segmented, Switch, Checkbox, Radio, RadioGroup, Tag, Count, Chip, Status, StatusPill, Text, Stack, Grid, Link, Image)
- **Table** (13): новый проп `sort`
- **Nav** (24): внутрь можно — Nav.Section, Nav.Item, Nav.Group (было — Nav.Section, Nav.Item)

#### Удалено

Ничего.

#### Нужно поправить в сайтах

Ничего: обновление без правок. После обновления запустите `npx sloyka-check src`.

<!-- release-notes:end -->

## 4.0.0

### Major Changes

- b66d486: **Компонент — в одной папке.** У каждого компонента теперь своя папка `components/<имя>/`: стили `<имя>.css`, нативная разметка `<имя>.html` (генерируется из React), скрипт поведения `<имя>.js` (если нужен), а в репозитории ещё React-компонент и истории Storybook.
  
  - **`index.css`** — основа для всех компонентов: порядок слоёв, шрифт, токены светлой и тёмной темы, сброс и база. Каждый `<имя>.css` начинается с `@import "../../index.css"`, поэтому один компонент можно подключить его же файлом:
  
    ```html
    <link rel="stylesheet" href="node_modules/sloyka/components/button/button.css">
    ```
  
  - В пакете появились `components/<имя>/` (CSS, HTML, JS — без React-исходников), `index.css` и `fonts/`. `sloyka-check` считает их публичными входами.
  - Новая раскладка — новая основная версия 4.0.0. Подключение на сайте при этом не меняется: `sloyka/styles.css` (все компоненты, основа внутри один раз), `native/*.html` и `native/*.js` остались на прежних местах и совпадают с прежними.

### Minor Changes

- b90bcb7: **Серверные формы без обходных путей.**
  
  - **`HiddenField`** (02 · Поля ввода) — скрытое поле `name` + `value`: CSRF-токен, идентификатор записи, скрытые фильтры. Значение есть в HTML сервера. Можно класть в `Form` и `Card`; в нативной вёрстке — `<input type="hidden">` прямо в форме, `sloyka-check` это пропускает.
  - **`Form.encType`** — `'multipart/form-data'` для файлов (также `application/x-www-form-urlencoded`, `text/plain`).
  - **`Field`**: типы `date` и `datetime-local`, пропсы `min`, `max`, `step` (число или `'any'`). Браузер сам не даёт отправить пустое обязательное поле или значение вне границ; дата уходит как `YYYY-MM-DD`, местное время — без пересчёта часового пояса.
  - **`Checkbox.value`** — что получит сервер у отмеченного флажка; несколько флажков с одним `name` дают `FormData.getAll(name)`.
  - **`Card.id`** — карточка становится секцией, на которую ведёт ссылка `#id` (работает без JS); её название для скринридера — заголовок `Card.Head`.
  
  Править в сайтах ничего не нужно.

<!-- release-notes:start -->

### Что нового и где лежит

#### Добавлено

- **HiddenField** (02 · Поля ввода) — `import { HiddenField } from 'sloyka'` · `components/field/Field.tsx` · Storybook: `компоненты-02-·-поля-ввода--default`

#### Изменено

- **Form** (00): новый проп `encType` (application/x-www-form-urlencoded · multipart/form-data · text/plain)
- **Field** (02): новый проп `max`
- **Field** (02): новый проп `min`
- **Field** (02): новый проп `step`
- **Field** (02): `type` — новые значения `date`, `datetime-local`
- **Checkbox** (03): новый проп `value`
- **Card** (06): новый проп `id`
- **Card** (06): внутрь можно — Card.Head, Card.Foot, KeyValue, Metric, Table, Button, ButtonGroup, Field, HiddenField, Search, Select, Textarea, Compose, Segmented, Switch, Checkbox, Radio, RadioGroup, Tag, Count, Chip, Status, StatusPill, Text, Stack, Grid, Link, Image (было — Card.Head, Card.Foot, KeyValue, Metric, Table, Button, ButtonGroup, Field, Search, Select, Textarea, Compose, Segmented, Switch, Checkbox, Radio, RadioGroup, Tag, Count, Chip, Status, StatusPill, Text, Stack, Grid, Link, Image)

#### Удалено

Ничего.

#### Нужно поправить в сайтах

Ничего: обновление без правок. После обновления запустите `npx sloyka-check src`.

<!-- release-notes:end -->

## 3.0.0

### Major Changes

- 19f281e: **Шаблон «Админка магазина»** — готовая панель администрирования из компонентов Sloyka, без ra-core и библиотеки маршрутизации, в двух вариантах:
  
  - **React** — `sloyka/templates/admin/react/`: страницы разбиты на компоненты (`AdminLayout`, `LoginPage`, `DashboardPage`, `OrdersPage`, `OrderFormPage`, `CustomersPage`, `CustomerPage`, `CustomerFormPage`, `ProductsPage`, `ProductFormPage`), плюс поиск, фильтры, сортировка и страницы (`list.ts`), проверка форм (`form.ts`) и адреса (`routes.ts`). `main.tsx` запускает `<AdminTemplate />`.
  - **HTML + CSS** — `sloyka/native/templates/admin/`: 12 страниц, сгенерированных из React-шаблона, переходы ссылками; меню, тема, календарь и окно «Удалить?» работают на скриптах Sloyka.
  - Storybook: «Шаблоны/Админка магазина» — приложение целиком (вход admin / admin) и каждая страница.
  
  **Переименовано:** прежний пример каркаса в Storybook теперь «Каркас/Админка альтернативная (старая)».
  
  **Исправлено:** `Field`, `Select`, `Textarea` в одной строке сетки с более высоким соседом (например, с подсказкой под полем) больше не растягиваются — поле прижато к верху.

### Minor Changes

- ff0f034: Графики и диаграммы — две новые группы, в React и в нативной вёрстке (HTML + CSS):
  
  - **25 · Графики:** `LineChart` (линии до трёх серий, значение на конце), `AreaChart` (одна величина с заливкой, линия порога и подписанный пик), `BarChart` (столбики, подписан самый высокий), `TrendCard` (плитка с числом, изменением и спарклайном).
  - **26 · Диаграммы:** `DonutChart` (кольцо с итогом в центре и легендой, цвета состояний через `tone`) и `ShareBar` (полоса долей целого с остатком «Свободно»).
  
  При наведении и касании показывается подсказка с точными числами. Работает без скрипта, на CSS, поэтому нативная разметка из `native/*.html` ведёт себя так же, как React. На узкой карточке график становится ниже, а подписи по оси реже. Для скринридера данные дублируются текстом.
  
  Новые токены цветов серий: `--sl-viz-1`, `--sl-viz-2`, `--sl-viz-3`, в светлой и тёмной теме. `sloyka-check` разрешает в нативной вёрстке `style` с координатами и цветами графиков, которые ставят сами компоненты.
- dd8061d: Девять новых компонентов, в React и в нативной вёрстке (HTML + CSS):
  
  - **27 · Вкладки:** `Tabs` — разделы одной страницы, число в разделе, красное — есть проблемы. На узком месте вкладки встают плитками в несколько рядов, без прокрутки.
  - **28 · Навигация по страницам:** `Breadcrumbs` (путь до страницы, середина сворачивается в «…») и `Pagination` (кнопками или ссылками, «Показано 101–120 из 312», выбор «по 20»).
  - **29 · Загрузка:** `Spinner` и `Skeleton` (текст, карточка, таблица).
  - **30 · Выбор даты:** `DatePicker` — одна дата или период, готовые периоды («7 дней», «Этот месяц»), выбор стрелками, скрытые поля для формы.
  - **31 · Окно подтверждения:** `Confirm` — красное для удаления (с вводом названия), жёлтое для обратимых действий.
  - **32 · Код и секреты:** `CodeBlock`, `Secret`, `Command` — с кнопкой «Копировать».
  - **33 · Список файлов:** `FileList` — в очереди, загружается, загружен, ошибка.
  - **34 · Лента событий:** `Timeline` — история объекта по дням.
  
  Скрипты для нативной вёрстки: `tabs.js`, `breadcrumbs.js`, `date-picker.js`, `confirm.js` (вместе с `modal.js`), `code.js`.
  Новые иконки: `chevron-left`, `home`, `calendar`, `clock`, `copy`, `eye`, `eye-off`, `trash`, `file`. Новые токены: `--sl-font-mono` и `--sl-on-crit` (текст на красной кнопке).
- 8a8e6f1: `DatePicker`: пропы `error` и `hint`, как у `Field`. Ошибка — красный текст под полем и красная рамка, поле получает `aria-invalid`, текст связан с ним через `aria-describedby`. Теперь у обязательной пустой даты видно, какое поле виновато:
  
  ```tsx
  <DatePicker label="Дата доставки" error="Обязательное поле" />
  ```
- cbda18b: **35 · Шапка и подвал** — в React и в нативной вёрстке (HTML + CSS):
  
  - `Header` — шапка сайта: знак, разделы и действия справа. На телефоне разделы прячутся под кнопку «Меню» (скрипт `header.js` для нативной вёрстки).
  - `Footer` — подвал в одну строку: текст слева, ссылки справа.
  - `Shell` принимает `footer`: подвал встаёт под рабочей областью, справа от бокового меню, и прижат к низу окна. Без `footer` каркас выглядит как раньше.
  - Готовые шаблоны в Storybook: «Каркас/Сайт» и «Каркас/Админка → С подвалом».
  
  **50 новых иконок** (всего 100): `download`, `save`, `share`, `send`, `printer`, `undo`, `link`, `external-link`, `logout`, `more`, `more-vertical`, `arrow-up`, `arrow-down`, `sort`, `list`, `settings`, `sliders`, `lock`, `unlock`, `check-circle`, `x-circle`, `star`, `bookmark`, `tag`, `folder`, `image`, `mail`, `chart`, `database`, `cloud`, `play`, `pause`, `stop`, `video-off`, `mic`, `volume`, `volume-off`, `monitor`, `mobile`, `cpu`, `wifi`, `wifi-off`, `battery`, `zap`, `thermometer`, `pin`, `globe`, `building`, `door`, `car`. Витрина всех иконок с поиском — Storybook, «Основа/Иконки».

### Patch Changes

- eeafaff: Инструкция для агентов (`agents/sloyka.md`): в нативной вёрстке разрешён `style` с координатами и цветами графиков и диаграмм (`--x`, `--y`, `--c`…). Его ставят сами компоненты 25 и 26, копируется он из `native/*.html` вместе с разметкой.

<!-- release-notes:start -->

### Что нового и где лежит

#### Добавлено

- **AreaChart** (25 · Графики) — `import { AreaChart } from 'sloyka'` · `src/react/components/chart/AreaChart.tsx` · Storybook: `компоненты-25-·-графики--default`
- **BarChart** (25 · Графики) — `import { BarChart } from 'sloyka'` · `src/react/components/chart/BarChart.tsx` · Storybook: `компоненты-25-·-графики--default`
- **LineChart** (25 · Графики) — `import { LineChart } from 'sloyka'` · `src/react/components/chart/LineChart.tsx` · Storybook: `компоненты-25-·-графики--default`
- **TrendCard** (25 · Графики) — `import { TrendCard } from 'sloyka'` · `src/react/components/chart/TrendCard.tsx` · Storybook: `компоненты-25-·-графики--default`
- **DonutChart** (26 · Диаграммы) — `import { DonutChart } from 'sloyka'` · `src/react/components/chart/DonutChart.tsx` · Storybook: `компоненты-26-·-диаграммы--default`
- **ShareBar** (26 · Диаграммы) — `import { ShareBar } from 'sloyka'` · `src/react/components/chart/ShareBar.tsx` · Storybook: `компоненты-26-·-диаграммы--default`
- **Tabs** (27 · Вкладки) — `import { Tabs } from 'sloyka'` · `src/react/components/tabs/Tabs.tsx` · Storybook: `компоненты-27-·-вкладки--default`
- **Breadcrumbs** (28 · Навигация по страницам) — `import { Breadcrumbs } from 'sloyka'` · `src/react/components/breadcrumbs/Breadcrumbs.tsx` · Storybook: `компоненты-28-·-навигация-по-страницам--default`
- **Pagination** (28 · Навигация по страницам) — `import { Pagination } from 'sloyka'` · `src/react/components/pagination/Pagination.tsx` · Storybook: `компоненты-28-·-навигация-по-страницам--default`
- **Skeleton** (29 · Загрузка) — `import { Skeleton } from 'sloyka'` · `src/react/components/loading/Loading.tsx` · Storybook: `компоненты-29-·-загрузка--default`
- **Spinner** (29 · Загрузка) — `import { Spinner } from 'sloyka'` · `src/react/components/loading/Loading.tsx` · Storybook: `компоненты-29-·-загрузка--default`
- **DatePicker** (30 · Выбор даты) — `import { DatePicker } from 'sloyka'` · `src/react/components/date-picker/DatePicker.tsx` · Storybook: `компоненты-30-·-выбор-даты--default`
- **Confirm** (31 · Окно подтверждения) — `import { Confirm } from 'sloyka'` · `src/react/components/confirm/Confirm.tsx` · Storybook: `компоненты-31-·-окно-подтверждения--default`
- **CodeBlock** (32 · Код и секреты) — `import { CodeBlock } from 'sloyka'` · `src/react/components/code/Code.tsx` · Storybook: `компоненты-32-·-код-и-секреты--default`
- **Command** (32 · Код и секреты) — `import { Command } from 'sloyka'` · `src/react/components/code/Code.tsx` · Storybook: `компоненты-32-·-код-и-секреты--default`
- **Secret** (32 · Код и секреты) — `import { Secret } from 'sloyka'` · `src/react/components/code/Code.tsx` · Storybook: `компоненты-32-·-код-и-секреты--default`
- **FileList** (33 · Список файлов) — `import { FileList } from 'sloyka'` · `src/react/components/file-list/FileList.tsx` · Storybook: `компоненты-33-·-список-файлов--default`
- **FileList.Item** (33 · Список файлов) — `import { FileList } from 'sloyka'` · `src/react/components/file-list/FileList.tsx` · Storybook: `компоненты-33-·-список-файлов--default`
- **Timeline** (34 · Лента событий) — `import { Timeline } from 'sloyka'` · `src/react/components/timeline/Timeline.tsx` · Storybook: `компоненты-34-·-лента-событий--default`
- **Timeline.Day** (34 · Лента событий) — `import { Timeline } from 'sloyka'` · `src/react/components/timeline/Timeline.tsx` · Storybook: `компоненты-34-·-лента-событий--default`
- **Timeline.Event** (34 · Лента событий) — `import { Timeline } from 'sloyka'` · `src/react/components/timeline/Timeline.tsx` · Storybook: `компоненты-34-·-лента-событий--default`
- **Footer** (35 · Шапка и подвал) — `import { Footer } from 'sloyka'` · `src/react/components/footer/Footer.tsx` · Storybook: `компоненты-35-·-шапка-и-подвал--default`
- **Header** (35 · Шапка и подвал) — `import { Header } from 'sloyka'` · `src/react/components/header/Header.tsx` · Storybook: `компоненты-35-·-шапка-и-подвал--default`

#### Изменено

- **Icon** (00): `name` — новые значения `chevron-left`, `home`, `calendar`, `clock`, `copy`, `eye`, `eye-off`, `trash`, `file`, `download`, `save`, `share`, `send`, `printer`, `undo`, `link`, `external-link`, `logout`, `more`, `more-vertical`, `arrow-up`, `arrow-down`, `sort`, `list`, `settings`, `sliders`, `lock`, `unlock`, `check-circle`, `x-circle`, `star`, `bookmark`, `tag`, `folder`, `image`, `mail`, `chart`, `database`, `cloud`, `play`, `pause`, `stop`, `video-off`, `mic`, `volume`, `volume-off`, `monitor`, `mobile`, `cpu`, `wifi`, `wifi-off`, `battery`, `zap`, `thermometer`, `pin`, `globe`, `building`, `door`, `car`
- **Shell** (24): новый проп `footer`

#### Удалено

Ничего.

#### Нужно поправить в сайтах

Ничего: обновление без правок. После обновления запустите `npx sloyka-check src`.

<!-- release-notes:end -->

## 2.0.1

### Patch Changes

- 0b6f2c4: Поиск (02 · Search): значок лупы всегда по центру поля. Раньше в ряду с более высокими полями (с подписью, подсказкой или ошибкой) лупа уезжала под поле. Править в сайтах ничего не нужно — и в React, и в нативной вёрстке исправление приходит с новым `styles.css`.

<!-- release-notes:start -->

### Что нового и где лежит

#### Добавлено

Ничего.

#### Изменено

Ничего.

#### Удалено

Ничего.

#### Нужно поправить в сайтах

Ничего: обновление без правок. После обновления запустите `npx sloyka-check src`.

<!-- release-notes:end -->

## 2.0.0

### Major Changes

- 1cee050: Нативные компоненты (HTML + CSS) рядом с React.
  
  - Каждый компонент 01–24 теперь есть и в нативном варианте: готовая разметка в `sloyka/native/<компонент>.html`, справочник `agents/native-components.md`, машиночитаемо `sloyka/native/components.json`. Разметка генерируется из React-компонентов, поэтому выглядит один в один.
  - Компонентам с поведением прилагается свой скрипт `sloyka/native/<компонент>.js`: модальное окно (`data-sl-open` / `data-sl-close`, Esc, затемнение, фокус), меню, тема (`theme.js` + `theme-head.js`), уведомления (`slToast.ok()`), сворачиваемая группа, подсказка, сегменты, строка сообщения, меню на телефоне, плавающее окно.
  - ИИ-агенты выбирают способ сборки сами: слово «Предикат» в запросе (в любой форме) или «только HTML и CSS» — нативные компоненты, иначе React. Пример: «я хочу написать модуль для предикат. Создай мне админ панель используя библиотеку sloyka».
  - `sloyka-check` проверяет `.html`: новые правила `native-unknown-class`, `native-own-class`, `native-own-tag`, `native-no-inline-style`, `native-no-style-tag`, `native-js-markup`.
  - Storybook: панель «Код» у каждого примера — вкладки «React», «HTML + CSS» и «JS компонента».
  - Меню аккаунта (18): кнопка-аватар `trigger={{ label, initials }}` открывает меню; Esc, щелчок снаружи и выбор пункта закрывают.
  - Новый компонент создаётся сразу в двух вариантах: `npm run new:component`.
  - Атрибут `hidden` всегда прячет элемент, даже если у компонента задан `display`.

<!-- release-notes:start -->

### Что нового и где лежит

#### Добавлено

Ничего.

#### Изменено

- **Menu** (18): новый проп `defaultOpen`
- **Menu** (18): новый проп `onOpenChange`
- **Menu** (18): новый проп `open`
- **Menu** (18): новый проп `trigger`

#### Удалено

Ничего.

#### Нужно поправить в сайтах

Ничего: обновление без правок. После обновления запустите `npx sloyka-check src`.

<!-- release-notes:end -->

## 1.0.1

### Patch Changes

- 489fcaf: Исправлено: компоненты в 1.0.0 были собраны в режиме разработки (`jsxDEV`), из-за чего боевая сборка Next.js падала на пререндере (`jsxDEV is not a function`). Теперь пакет всегда собирается как production; тест следит за этим.
  
  Документация: установка через pnpm и yarn (`pnpm add sloyka`, `pnpm exec sloyka-check`), проверка встраивается в команду `build` (`"build": "sloyka-check src && vite build"`) — так она работает во всех менеджерах пакетов.
  
  Storybook (витрина компонентов) в npm-пакет не входит — он запускается из репозитория: `git clone https://github.com/Grip2287/sloyka-ui`, затем `npm install` и `npm run storybook` (http://localhost:6006). Как пользоваться — темы, ширины, песочница Controls, шаблоны и референсы — в `docs/GUIDE.md`, раздел «Storybook — витрина компонентов».

<!-- release-notes:start -->

### Что нового и где лежит

#### Добавлено

Ничего.

#### Изменено

Ничего.

#### Удалено

Ничего.

#### Нужно поправить в сайтах

Ничего: обновление без правок. После обновления запустите `npx sloyka-check src`.

<!-- release-notes:end -->

## 1.0.0

### Major Changes

- afd3418: Sloyka 1.0 — React-библиотека. HTML-версия и веб-компоненты 0.1.x удалены (они остаются в `@grip2287/sloyka@0.1.0` и теге `v0.1.0`). Пакет называется `sloyka` и публикуется на npmjs.com. Сайты собираются только из компонентов: проверка `sloyka-check`, правила `sloyka/eslint` и `sloyka/stylelint`. Инструкция: `docs/GUIDE.md`; для ИИ-агентов (Codex, Cursor, Copilot, Gemini CLI) — `agents/sloyka.md` в пакете.

<!-- release-notes:start -->

### Что нового и где лежит

Первый выпуск React-версии: 65 компонентов в группах 00–24. Справочник: `docs/GUIDE.md`, полный список props: `sloyka/components.json`.

- **00 · Основа:** Form, Grid, Icon, Image, Link, Page, Stack, Text, ThemeProvider, ThemeScript, ThemeToggle
- **01 · Кнопки:** Button, ButtonGroup
- **02 · Поля ввода:** Compose, Field, Search, Select, Textarea
- **03 · Переключатели:** Checkbox, Radio, RadioGroup, Segmented, Switch
- **04 · Теги и счётчики:** Chip, Count, Tag
- **05 · Статусы:** Status, StatusPill
- **06 · Карточка объекта:** Card, Card.Foot, Card.Head, KeyValue
- **07 · Карточка показателя:** Metric
- **08 · Карточки-ссылки и шаги:** LinkCard, Steps
- **09 · Баннеры:** Banner, Banner.Item
- **10 · Сводка цифрами:** Stats
- **11 · Список с группами:** Group, List, Row
- **12 · Раскрывающиеся разделы:** Disclosure
- **13 · Таблица:** Table
- **14 · Пустое состояние и загрузка файла:** Dropzone, Empty
- **15 · Заголовок страницы и панель фильтров:** PageHeader, Toolbar, Toolbar.End
- **16 · Верхняя панель админки:** Topbar
- **17 · Строка состояния и плавающие кнопки:** DockButton, StatusBar
- **18 · Меню аккаунта:** Menu, Menu.Item, Menu.Separator
- **19 · Выбор из плиток:** Picker, Tile
- **20 · Плавающее окно:** Window
- **21 · Модальное окно:** Modal
- **22 · Уведомления и подсказка:** ToastProvider, Tooltip
- **23 · Карточка входа:** Login
- **24 · Боковое меню: полное и рейл:** Nav, Nav.Item, Nav.Section, Shell

<!-- release-notes:end -->

## 0.1.0

### Minor Changes

- 907222d: Первая версия: 24 группы компонентов операторской панели, каркас с адаптивным меню, светлая и тёмная тема, Storybook.
