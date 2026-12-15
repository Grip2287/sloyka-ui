# Sloyka — инструкция для разработчика

Sloyka — библиотека компонентов для операторских панелей и админок. Светлая и тёмная тема, адаптив (телефон, планшет, монитор).

Каждый компонент есть в двух вариантах с одинаковым видом:

- **React** — для сайтов на Vite и Next.js (App Router);
- **нативный (HTML + CSS)** — готовая разметка и общий `styles.css`, без React и сборщика. Компонентам с поведением (модальное окно, меню, тема…) прилагается свой маленький скрипт. Подробно — раздел 4А.

## 1. Главное правило

**Страница собирается только из компонентов Sloyka** — React или нативных. Вид и вёрстка компонентов закрыты. Ниже правила для React; для нативной вёрстки они те же по смыслу (раздел 4А).

| Можно | Нельзя |
|---|---|
| Менять тексты, данные, логику, порядок блоков | Писать свои теги: `<div>`, `<button>`, `<table>`… |
| Выбирать компоненты 01–35 и их разрешённые варианты (`variant`, `size`, `tone`…) | Передавать компонентам `className` и `style` |
| Писать свои функции-компоненты, которые возвращают **только** компоненты Sloyka (страницы, обёртки с состоянием, загрузку данных) | Писать CSS для классов `.sl-*` и использовать их в разметке |
| Подключать шаблон темы `sloyka/templates/…` | Импортировать внутренности пакета (`sloyka/dist/…`) |
| Управлять вкладками, модалками, меню через props | Подключать `styled-components`, `@emotion/styled` для обхода правил |

Почему так: все сайты выглядят одинаково и обновляются одной версией пакета. Правка вида делается один раз в библиотеке, а не в каждом проекте.

**Нужного компонента нет?** Не собирайте его из тегов. Напишите владельцу библиотеки, что нужно и где. Он добавит компонент в Sloyka, и он появится в следующей версии.

Правила проверяются автоматически (раздел 6). Сборка с нарушением падает.

## 2. Установка

```bash
npm i sloyka@2.0.0        # npm
pnpm add sloyka@2.0.0     # pnpm
yarn add sloyka@2.0.0     # yarn
```

Пакет один и тот же в любом менеджере: он берётся с npmjs.com. Дальше в инструкции команды даны для npm; в pnpm вместо `npx` — `pnpm exec`, вместо `npm run` — `pnpm run`.

Ставьте точную версию. Обновление — смена версии в `package.json` (раздел 8).

Подключение один раз в корне приложения:

```tsx
// Vite: src/main.tsx
import 'sloyka/styles.css';
import { ThemeProvider, ToastProvider } from 'sloyka';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <ToastProvider>
      <App />
    </ToastProvider>
  </ThemeProvider>,
);
```

```tsx
// Next.js: app/layout.tsx — здесь <html> и <body> разрешены
import 'sloyka/styles.css';
import { ThemeProvider, ThemeScript, ToastProvider } from 'sloyka';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head><ThemeScript /></head>
      <body>
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

`ThemeScript` ставит сохранённую тему до отрисовки, поэтому страница не мигает. `suppressHydrationWarning` нужен, потому что скрипт меняет атрибут `data-theme` у `<html>` раньше React.

## 3. Где что лежит

| Что | В репозитории | В пакете (`node_modules/sloyka`) | Импорт |
|---|---|---|---|
| Компоненты (React) | `components/<имя>/<Имя>.tsx` | `dist/` | `import { Button } from 'sloyka'` |
| Стили всех компонентов | `index.css` + `components/<имя>/<имя>.css` | `dist/styles.css` | `import 'sloyka/styles.css'` |
| Один компонент (CSS, HTML, скрипт) | `components/<имя>/` | `components/<имя>/` | `<link href="…/sloyka/components/button/button.css">` |
| Основа: токены, шрифт, сброс | `index.css`, `fonts/` | `index.css`, `fonts/` | `sloyka/index.css` (каждый CSS компонента подключает её сам) |
| Шаблоны темы | `templates/*.css` | `templates/` | `import 'sloyka/templates/<имя>.css'` |
| Список компонентов и props | генерируется | `components.json` | `sloyka/components.json` |
| Проверка проекта | `src/check/`, `bin/` | `dist/check/`, `bin/sloyka-check.js` | `sloyka-check`, `sloyka/eslint`, `sloyka/stylelint` |
| Истории Storybook | `components/<имя>/<Имя>.stories.tsx` | — | `npm run storybook` |
| Справочник для Claude | `plugin/skills/sloyka/` | — | плагин `sloyka` |

### Браузеры

Sloyka открывается и работает в браузерах не старше:

| Браузер | Версия | С какого года |
|---|---|---|
| Chrome, Edge, Яндекс Браузер, Opera (Chromium) | 88+ | 2021 |
| Firefox | 84+ | 2020 |
| Safari на Mac | 14.1+ | 2021 |
| Safari на iPhone и iPad | iOS 14.5+ | 2021 |

Так сделано для стендов, киосков и рабочих мест, где браузер не обновляют. Каждый выпуск проверяется в Chromium 92 (движок Chrome и Edge 92), Firefox 91 и в новых Chrome, Edge и Firefox (см. ниже «Проверка в браузерах»).

**Сборка сайта под те же версии.** Возьмите их из пакета, чтобы Vite не пересобрал код и CSS под новые браузеры:

```ts
// vite.config.ts
import { esbuildTargets } from 'sloyka/browsers';
export default defineConfig({ plugins: [react()], build: { target: esbuildTargets(), cssTarget: esbuildTargets() } });
```

Next.js, Webpack, Create React App, Babel и Autoprefixer читают поле `browserslist` в `package.json`: `["chrome >= 88", "edge >= 88", "firefox >= 84", "safari >= 14.1", "ios_saf >= 14.5"]`. Тот же список отдаёт `browserslist()` из `sloyka/browsers`.

Если все рабочие места на одном браузере, укажите его версию: `target: ['chrome92']` в Vite или `["chrome >= 92"]` в `browserslist`. Версия должна быть не ниже версии из таблицы выше.

- **Подключайте `dist/styles.css`** (`import 'sloyka/styles.css'`). В нём нет каскадных слоёв `@layer`: браузер без них выбросил бы стили целиком, и страница осталась бы голой. Порядок правил тот же, внешний вид в новых браузерах не меняется.
- Файлы одного компонента `components/<имя>/<имя>.css` и основа `index.css` написаны со слоями. Они работают только в новых браузерах (Chrome 99+, Firefox 97+, Safari 15.4+).
- React-модули и скрипты `native/*.js` собраны под те же версии.
- В старых браузерах часть мелочей проще, но страница работает:
  - полупрозрачные рамки и подсветки заменены ровными цветами;
  - без `:focus-visible` (Safari до 15.4) рамку фокуса рисует сам браузер;
  - хлебные крошки, вкладки, пагинация, даты и графики без контейнерных запросов (`@container`) перестраиваются по ширине окна: в сборке у каждого `@container` есть запасной `@media`;
  - высота каркаса, меню и окна — в `vh`; `dvh` (без панелей браузера телефона) подключается через `@supports` там, где он есть;
  - фокус поля — рамка и обводка цвета фокуса, без `color-mix`;
  - подвал каркаса раскладывается по атрибуту `data-footer` (его ставит `Shell`), без `:has()`;
  - мобильное меню выезжает через `transform: translateX(…)`, галочка флажка — через `transform`;
  - в рейле бокового меню подписи не сокращаются (`:has()`).
  - Модальное окно без `<dialog>` (Safari до 15.4) скрипт открывает поверх страницы с затемнением.
- Стили сайта переопределяют Sloyka без `!important`: подключайте их после `sloyka/styles.css`. Проще всего менять токены (`:root { --sl-r-md: 10px; }`). Правило по классу работает, если селектор не слабее библиотечного: `.sl-btn` у сайта перебивает `.sl-btn`, но не `.sl-btn--primary`.
- Границы задаёт `src/browsers.js` (в пакете — `sloyka/browsers`). Сборку проверяет `tests/unit/compat.test.js`: в ней нет `@layer`, `color-mix` стоит только внутри `@supports`, `dvh` — только внутри `@supports`, у каждого `@container` есть `@media`, отдельных `translate`/`scale`/`rotate` нет, JS не новее ES2020.

#### Проверка в браузерах

`npm run test:compat` проверяет готовый пакет так, как его получит сайт:

1. `npm pack` и установка `.tgz` в тестовое приложение (`tests/compat/app`) со своими стилями: другой цвет главной кнопки и скругление карточек, без `!important`.
2. Сборка приложения через Vite с целями из `sloyka/browsers`.
3. Запуск в каждом найденном браузере, в светлой и тёмной теме, на ширинах 320, 390, 768, 1024 и 1440.

Самопроверка в странице смотрит:
- цвета темы и сетку;
- что стили приложения важнее библиотеки;
- меню на телефоне: закрытое не закрывает содержимое, кнопка открывает, Esc закрывает, фокус возвращается;
- галочку флажка и заметный фокус;
- диалог: виден целиком, после закрытия фокус возвращается на кнопку;
- широкую таблицу: прокручивается внутри своего блока;
- подписи графиков и кнопки формы: в пределах экрана;
- ошибки в консоли.

Старые браузеры передайте переменной `SLOYKA_COMPAT_BROWSERS="chrome92=путь;firefox91=путь"`. Новые Chrome, Edge и Firefox находятся сами.

Ключи: `--quick` — только ширины 390 и 1440, без снимков; `--only=chrome92,firefox91` — выбранные браузеры; `--skip-pack` — взять уже собранное приложение; `--no-shots` — без снимков. Проверку, которую браузер не дал выполнить, отчёт помечает «не проверено», а не «прошло». Так бывает с фокусом в безголовом Firefox.

- Снимки экрана — в `compat-results/shots`.
- Если хоть одна проверка не прошла, появляется `compat-results/compat-report.md` для разработчика Sloyka, и команда завершается с ошибкой. В CI это останавливает выпуск.
- В CI (задача `compat`):
  - в PR идёт быстрая проверка: ширины 390 и 1440, без снимков, несколько минут;
  - после слияния в `main` идёт полная проверка, она и пропускает выпуск в npm;
  - если изменились только тексты (`docs/`, `*.md`, `LICENSE`), браузеры не запускаются;
  - задача ограничена 45 минутами;
  - браузер, который не ответил на первых двух запусках, считается незапустившимся, остальные его запуски пропускаются.

## 4. Компоненты

Полный список props с допустимыми значениями — `plugin/skills/sloyka/components.md` (генерируется из `components.json`) и вкладка Controls в Storybook.

| № | Группа | Компоненты |
|---|---|---|
| 00 | Основа | `Text`, `Stack`, `Grid`, `Page`, `Link`, `Image`, `Form`, `Icon`, `ThemeProvider`, `ThemeScript`, `ThemeToggle` |
| 01 | Кнопки | `Button`, `ButtonGroup` |
| 02 | Поля ввода | `Field`, `FileInput`, `HiddenField`, `Search`, `Select`, `Textarea`, `Compose`, `Fieldset` |
| 03 | Переключатели | `Segmented`, `Switch`, `Checkbox`, `Radio`, `RadioGroup` |
| 04 | Теги и счётчики | `Tag`, `Count`, `Chip` |
| 05 | Статусы | `Status`, `StatusPill` |
| 06 | Карточка объекта | `Card`, `Card.Head`, `Card.Foot`, `KeyValue` |
| 07 | Карточка показателя | `Metric` |
| 08 | Карточки-ссылки и шаги | `LinkCard`, `Steps` |
| 09 | Баннеры | `Banner`, `Banner.Item` |
| 10 | Сводка цифрами | `Stats` |
| 11 | Список с группами | `List`, `Row`, `Group` |
| 12 | Раскрывающиеся разделы | `Disclosure` |
| 13 | Таблица | `Table` |
| 14 | Пустое состояние и загрузка файла | `Empty`, `Dropzone` |
| 15 | Заголовок страницы и панель фильтров | `PageHeader`, `Toolbar`, `Toolbar.End`, `Section` |
| 16 | Верхняя панель | `Topbar` |
| 17 | Строка состояния и плавающие кнопки | `StatusBar`, `DockButton` |
| 18 | Меню аккаунта | `Menu`, `Menu.Item`, `Menu.Separator` |
| 19 | Выбор из плиток | `Picker`, `Tile` |
| 20 | Плавающее окно | `Window` |
| 21 | Модальное окно | `Modal` |
| 22 | Уведомления и подсказка | `ToastProvider` + `useToast()`, `Tooltip` |
| 23 | Карточка входа | `Login` |
| 24 | Боковое меню и каркас | `Shell`, `Nav`, `Nav.Section`, `Nav.Item`, `Nav.Group`. На планшете меню — узкий рейл: подписи и текст любого компонента внутри — в одну строку с многоточием |
| 25 | Графики | `LineChart`, `AreaChart`, `BarChart`, `TrendCard` |
| 26 | Диаграммы | `DonutChart`, `ShareBar` |
| 27 | Вкладки | `Tabs` |
| 28 | Навигация по страницам | `Breadcrumbs`, `Pagination` |
| 29 | Загрузка | `Spinner`, `Skeleton` |
| 30 | Выбор даты | `DatePicker` |
| 31 | Окно подтверждения | `Confirm` |
| 32 | Код и секреты | `CodeBlock`, `Secret`, `Command` |
| 33 | Список файлов | `FileList`, `FileList.Item` |
| 34 | Лента событий | `Timeline`, `Timeline.Day`, `Timeline.Event` |
| 35 | Шапка и подвал | `Header`, `Footer` |

Пример страницы:

```tsx
import { Shell, Topbar, Nav, PageHeader, Toolbar, Search, Button, Grid, Card, KeyValue, Status, Table, ThemeToggle, useToast } from 'sloyka';

export function Objects({ rows, events }: { rows: Obj[]; events: Ev[] }) {
  const toast = useToast();
  return (
    <Shell
      topbar={
        <Topbar brand={{ mark: 'П', name: 'Пульт' }} title="Объекты">
          <ThemeToggle />
        </Topbar>
      }
      nav={
        <Nav current="/">
          <Nav.Item href="/" icon="grid">Объекты</Nav.Item>
          <Nav.Item href="/journal" icon="journal" count={3}>Журнал</Nav.Item>
        </Nav>
      }
    >
      <PageHeader title="Объекты" />
      <Toolbar>
        <Search aria-label="Поиск объекта" />
        <Toolbar.End>
          <Button variant="primary" icon="plus" onClick={() => toast.ok('Объект добавлен')}>Добавить</Button>
        </Toolbar.End>
      </Toolbar>
      <Grid columns="auto">
        {rows.map(o => (
          <Card key={o.id} accent={o.state}>
            <Card.Head title={o.name} />
            <KeyValue items={[['Адрес', o.address], ['Статус', <Status tone={o.state}>{o.stateText}</Status>]]} />
          </Card>
        ))}
      </Grid>
      <Table
        columns={[{ key: 'time', title: 'Время', width: 'min' }, { key: 'text', title: 'Событие' }]}
        rows={events}
        rowKey="id"
        empty="Событий нет"
      />
    </Shell>
  );
}
```

Точные имена props у каждого компонента сверяйте со справочником: пример показывает подход, а не полный API.

### Ссылки в Next.js и react-router

Компоненты со ссылками (`Link`, `Button`, `LinkCard`, `Nav.Item`, `Row`) принимают `linkAs` — компонент роутера:

```tsx
import NextLink from 'next/link';            // или { Link } from 'react-router-dom'
<Nav.Item href="/journal" linkAs={NextLink}>Журнал</Nav.Item>
```

Без `linkAs` рисуется обычная ссылка `<a>`.

### Тема

`ThemeToggle` переключает светлую и тёмную тему и запоминает выбор (`localStorage`, ключ `sl-theme`). Из кода — `useTheme()`: `{ theme, resolvedTheme, setTheme }`.

### Уведомления

```tsx
const toast = useToast();
toast.ok('Сохранено');
toast.warn('Связь нестабильна', { title: 'Шлюз-04' });
toast.crit('Не удалось загрузить журнал');   // не исчезает сам
```

### Графики и диаграммы

Каждый график — готовая карточка с заголовком: данные передаются props, оси, сетка, легенда и подписи рисуются сами.

```tsx
<LineChart title="Трафик сети" note="За 7 дней, Гбит/с" unit=" Гбит/с"
  labels={['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']}
  series={[{ name: 'Входящий', values: [4.2, 5.1, 4.8, 6.3, 7.1, 5.2, 4.6] }]} />
<AreaChart title="Загрузка процессора" labels={hours} values={cpu} unit=" %" threshold={80} thresholdLabel="порог 80 %" />
<BarChart title="События" labels={dates} values={events} name="Событий" />
<TrendCard label="Камер в сети" value={128} delta="+4" deltaTone="ok" note="за неделю" values={last12} />
<DonutChart title="Устройства по состоянию" totalLabel="устройств"
  items={[{ label: 'В сети', value: 128, tone: 'ok' }, { label: 'Авария', value: 3, tone: 'crit' }]} />
<ShareBar title="Хранилище" total={8} unit=" ТБ" items={[{ label: 'Видео', value: 4.1 }, { label: 'Журналы', value: 1.2 }]} />
```

- **Цвета.** Серии берут цвета по порядку (`--sl-viz-1…8`): восемь цветов, девятая серия и дальше — серые. Для статусов у `DonutChart` есть `tone`: `ok`, `warn`, `crit`, `off`. `TrendCard` красит изменение по смыслу (`deltaTone`), а не по знаку: рост аварий — `crit`.
- **Палитра** выбирается для всего сайта, свои цвета не задаются. Варианты: основная (по умолчанию), `calm` — спокойная, `contrast` — для людей с нарушением цветового зрения (Okabe–Ito), `vivid` — яркая, `mono` — оттенки синего для упорядоченных данных (по возрастанию, по уровням). В React — `<ThemeProvider palette="calm">`; без React или для отрисовки на сервере — атрибут на `<html data-palette="calm">` (подходит любой предок). Светлый и тёмный вариант каждой палитры подставляются сами.
- **Шкала** начинается с нуля, верх — круглое число над максимумом (или `max`). Отрицательные значения считаются нулём.
- **Подсказка** с точными числами появляется при наведении и касании. На узкой карточке график ниже, подписи по оси реже, кольцо встаёт над легендой.
- **Скринридер** получает те же данные текстом.

### Вкладки, навигация, загрузка, даты

```tsx
<Tabs aria-label="Разделы объекта" items={[
  { value: 'overview', label: 'Обзор', content: <Overview /> },
  { value: 'events', label: 'События', count: 3, tone: 'crit', content: <Events /> },
]} />
<Breadcrumbs items={[{ label: 'Объекты', href: '/', icon: 'home' }, { label: 'КПП-1', href: '/kpp-1' }, { label: 'Камера 3' }]} />
<Pagination page={page} pages={16} total={312} pageSize={20} onChange={setPage} />   {/* или href={(p) => `?page=${p}`} */}
<Skeleton variant="table" rows={5} />                                              {/* пока данных нет */}
<Spinner block label="Загружаем события…" />
<DatePicker label="Период" mode="range" value={period} onChange={setPeriod} />     {/* { from: '2026-11-17', to: '2026-11-23' } */}
```

- **Вкладки** на узком месте встают плитками в несколько рядов, без прокрутки. Стрелки ← →, Home, End тоже переключают.
- **Хлебные крошки:** последний пункт без `href` — текущая страница. На узком месте середина пути сворачивается в «…».
- **Пагинация** кнопками (`onChange`) или ссылками (`href`). Строка «Показано 101–120 из 312» — если заданы `total` и `pageSize`; выбор «по 10 / 20 / 50» — если задан `onPageSizeChange`.
- **Загрузка:** для кнопки — `<Button busy>`, для блока — `Spinner block`, на месте карточки, текста и таблицы — `Skeleton`.
- **Выбор даты:** даты — строки «ГГГГ-ММ-ДД». Одна дата — щелчок; период (`mode="range"`) — два щелчка или готовый период, затем «Применить». С `name` календарь кладёт значение в скрытые поля формы. Ошибка и пояснение — как у `Field`: `error="Обязательное поле"`, `hint="…"`. Календарь раскрывается под полем, в потоке страницы.

### Подтверждение, код, файлы, лента событий

```tsx
<Confirm title="Удалить объект «КПП-1»?" open={open} onOpenChange={setOpen}
  requireText="КПП-1" confirmLabel="Удалить" onConfirm={remove}>
  Вместе с ним удалятся 4 камеры. Отменить это нельзя.
</Confirm>
<CodeBlock title="config.yaml" code={yaml} />
<Secret label="API-ключ" value={key} />
<Command command="npm install sloyka" />
<FileList summary="3 файла · 166 МБ">
  <FileList.Item name="Запись.mp4" size="162 МБ" status="uploading" progress={52} onCancel={cancel} />
  <FileList.Item name="Список.xlsx" status="error" error="Связь прервалась" onRetry={retry} />
</FileList>
<Timeline>
  <Timeline.Day>Сегодня</Timeline.Day>
  <Timeline.Event title="Камера 3 не отвечает" time="14:32" tone="crit">Нет видео 12 минут.</Timeline.Event>
</Timeline>
```

- **Confirm:** `tone="crit"` (по умолчанию) — удаление и необратимое, красная кнопка; `tone="warn"` — заметное, но обратимое. `requireText` — главная кнопка включится, когда введут этот текст.
- **Код и секреты:** кнопка копирования на 1,5 с показывает «Скопировано». Секрет скрыт точками, «глаз» показывает его. Шрифт — токен `--sl-font-mono`.
- **Список файлов:** состояния `queued`, `uploading`, `done`, `error`. Кнопки «Отменить», «Повторить», «Удалить» появляются, если переданы обработчики.
- **Лента событий:** новые сверху, по дням. Тон кружка: `crit`, `warn`, `ok`, без тона — действие человека или сведения; иконку можно задать сами (`icon`).

### Формы: файлы, несколько значений, группы полей

```tsx
<Form action="/requests" method="post" encType="multipart/form-data">
  <FileInput label="Вложение" name="doc" accept=".pdf,.docx" onDrop={(files, accepted) => log('file.drop', { accepted })} />
  <Select label="Метки" name="tags" multiple defaultValue={['video', 'alarm']} options={tags} />
  <Fieldset legend="Предпросмотр" disabled>
    <Field label="Название" name="title" />
    <FileInput label="Образец" name="sample" />
  </Fieldset>
</Form>
```

- **Файл:** всё поле — зона сброса. Во время перетаскивания у поля видна пунктирная рамка, сброшенные файлы уходят с формой, как выбранные вручную. Если в поле без `multiple` сбросить несколько файлов, под полем появится «Можно выбрать только один файл», а прежний выбор останется. Отключённое поле сброс игнорирует. `onDrop(files, accepted)` — для журнала событий; `onChange` вызывается и после выбора, и после сброса.
- **Статус выбора** под полем называет выбранные файлы или ошибку сброса. Скринридер объявляет его сам, фокус не переходит.
- **Несколько значений:** `Select` с `multiple` — открытый список, выбор с Ctrl/Shift и пробелом. `value` и `defaultValue` — список; каждое значение уходит с формой отдельно под одним `name`; `onChange(value, event, values)` — третий аргумент со всеми выбранными.
- **Группа полей:** `Fieldset` с названием `legend` (или `aria-label`, если названия не видно). `disabled` отключает всё внутри — поля, кнопки, выбор и сброс файла, — и эти поля не уходят с формой.

### Именованный раздел

```tsx
<Section id="funnel" label="Воронка заявок" measure="count"><Table … /></Section>
<Section label="Этапы" ref={chartRef} onPointerMove={showTip} onPointerLeave={hideTip} onClick={pick}><BarChart … /></Section>
<Section label="Обсуждение" role="log" focusable ref={logRef} onScroll={loadOlder}>{messages}</Section>
```

- `id` — якорь для ссылок `#funnel`; `label` (или `aria-labelledby` с id видимого заголовка) — имя раздела для скринридера.
- `measure` ставит атрибут `data-measure`: по нему приложение понимает, в чём измерено содержимое.
- `role="log"` — журнал, в который дописываются записи; `focusable` — раздел получает фокус с клавиатуры (например, чтобы прокручивать журнал стрелками).
- Обработчики `onPointerDown`, `onPointerMove`, `onPointerUp`, `onPointerLeave`, `onClick`, `onScroll` и `ref` на элемент — для графиков и журналов, которым нужен доступ к разделу.

### Шапка, подвал и каркас страницы

```tsx
// Сайт: шапка, рабочая область, подвал
<Header brand={{ mark: 'П', name: 'Пульт' }} links={[
  { label: 'Главная', href: '/', current: true },
  { label: 'Цены', href: '/prices' },
]}>
  <ThemeToggle />
  <Button size="sm" variant="primary" href="/try">Попробовать</Button>
</Header>
<Page width="wide">…</Page>
<Footer text="© 2026 «Пульт»" links={[{ label: 'Помощь', href: '/help' }]} />

// Админка: шапка, боковое меню, рабочая область, подвал
<Shell topbar={<Topbar … />} nav={<Nav>…</Nav>} footer={<Footer text="© 2026 «Пульт» · версия 4.2.0" />}>
  …
</Shell>
```

- **Header** — шапка сайта. На телефоне разделы прячутся под кнопку «Меню»; Esc и переход по разделу закрывают его. Для админки — `Topbar` (16).
- **Footer** — подвал в одну строку: текст слева, ссылки справа.
- **Shell** с `footer` ставит подвал под рабочей областью, справа от меню, и прижимает его к низу окна.
- Готовые шаблоны в Storybook: «Каркас/Сайт», «Шаблоны/Админка магазина» (ниже) и прежняя «Каркас/Админка альтернативная (старая)».

### Шаблон «Админка магазина»

Готовая панель администрирования: вход, «Обзор» (цифры, графики, последние заказы), «Заказы», «Клиенты» (список и карточка), «Товары». В списках — поиск, фильтры, сортировка и страницы; в формах — проверка с ошибками под полями и удаление с подтверждением. Только компоненты Sloyka, без ra-core и библиотеки маршрутизации.

| Вариант | Где | Как начать |
|---|---|---|
| React | `sloyka/templates/admin/react/` | скопируйте файлы в `src/` проекта на Vite + React; `main.tsx` запускает `<AdminTemplate />` |
| HTML + CSS | `sloyka/native/templates/admin/` | 12 страниц (`index.html`, `orders.html`, `customer.html`…), переходы ссылками; меню, тема, календарь и окно «Удалить?» — на скриптах Sloyka |

Страницы разбиты на компоненты (`AdminLayout`, `DashboardPage`, `OrdersPage`, `OrderFormPage`…), данные лежат в `AdminApp.tsx`. Чтобы подключить сервер, замените сохранение и удаление там своими запросами. Подробности — в `templates/admin/README.md`. В Storybook: «Шаблоны/Админка магазина». Демо-вход — `admin` / `admin`.

### Иконки

`<Icon name="download" />` или проп `icon` у кнопок, меню, карточек. Все 100 иконок с поиском по имени — Storybook, «Основа/Иконки». Сетка 16×16, линия 1,5, цвет — от текста.

### Storybook — витрина компонентов

Storybook показывает каждый компонент вживую: в светлой и тёмной теме, на любой ширине, с песочницей для настроек. Он **не входит в npm-пакет** (сайту он не нужен) и запускается из репозитория:

```bash
git clone https://github.com/Grip2287/sloyka-ui
cd sloyka-ui
npm install          # или pnpm install
npm run storybook    # откроется http://localhost:6006
```

Нужен Node.js 20.19 или новее. Обновить витрину до свежей версии библиотеки: `git pull`, затем снова `npm install` и `npm run storybook`.

Как пользоваться:

| Что | Где |
|---|---|
| Компоненты 01–35 | слева «Компоненты»: номер в названии — тот же, что в этой инструкции и в `agents/components.md` |
| Как выглядит в обеих темах | вверху кнопка «Обе рядом» — светлая и тёмная тема одновременно; рядом выбор одной темы |
| Как выглядит на телефоне и планшете | вверху значки ширины (390, 768, 1024, 1440) |
| Какие есть настройки | у компонента история «Песочница» → внизу вкладка **Controls**: меняете значение — пример сразу перерисовывается. Имена и значения там те же, что в props компонента |
| Как написать в коде | внизу панель **Код**: вкладка «React» — код примера на React, «HTML + CSS» — тот же пример нативными компонентами, «JS компонента» — скрипт поведения. Кнопка «Copy» копирует код. Описание и все props — вкладка **Docs** |
| Токены (цвета, размеры, шрифт) | «Основа → Токены» |
| Свои цвета и скругления | «Основа → Редактор темы», затем «＋ В шаблон» |
| Размер и скругление одного компонента | в «Песочнице» группа «Размер и форма», затем «＋ В шаблон» над примером |
| Собрать и сохранить шаблон | «Основа → Мой шаблон» → название («Шаблон 1») → «Сохранить в библиотеку». Появятся `templates/template-1.css` и `.json` |
| Все сохранённые шаблоны | «Основа → Все шаблоны» |
| Стиль с другого сайта | «Референсы → Добавить референс» (ссылка или файлы) — сразу создаёт шаблон с названием референса |

Сохранение в библиотеку работает только в запущенном `npm run storybook`. В собранной витрине (`npm run build-storybook`) шаблон можно скопировать или скачать как CSS. Новый шаблон попадает к сайтам со следующим выпуском пакета (`sloyka/templates/<имя>.css`).

## 4А. Нативные компоненты (HTML + CSS)

Тот же набор компонентов 01–35 без React: страница — обычный `.html`, стили — `sloyka/dist/styles.css`. Разметка каждого компонента **сгенерирована из React-компонента**, поэтому выглядит один в один.

| Что | Где в пакете |
|---|---|
| Фрагменты всех вариантов компонента | `native/<компонент>.html` (например `native/modal.html`, `native/button.html`) |
| Справочник с разметкой по всем компонентам | `agents/native-components.md` |
| То же для программ | `native/components.json` |
| Скрипты поведения | `native/modal.js`, `menu.js`, `theme.js`, `theme-head.js`, `toast.js`, `group.js`, `tooltip.js`, `segmented.js`, `compose.js`, `shell.js`, `window.js`, `tabs.js`, `breadcrumbs.js`, `date-picker.js`, `confirm.js` (вместе с `modal.js`), `code.js`, `header.js`, `file-input.js`. Графикам, диаграммам, пагинации, загрузке, списку файлов и ленте событий скрипт не нужен |
| Стили и шрифты | `dist/styles.css`, `dist/fonts/` |

**Когда выбирать.** Модули для системы «Предикат» и любые проекты, где нужен чистый HTML и CSS. ИИ-агент выбирает этот способ сам, если в запросе есть слово «Предикат» или просьба «только HTML и CSS» (раздел 9).

**Подключение:**

```html
<head>
  <script src="node_modules/sloyka/native/theme-head.js"></script>   <!-- тема без мигания -->
  <link rel="stylesheet" href="node_modules/sloyka/dist/styles.css">
</head>
<body>
  …фрагменты из native/*.html…
  <script src="node_modules/sloyka/native/modal.js"></script>   <!-- только скрипты тех компонентов, что есть на странице -->
</body>
```

Без сборщика скопируйте `node_modules/sloyka/dist/` и нужные `native/*.js` в проект и поправьте пути.

**Правила** (их проверяет `sloyka-check`, раздел 6):

| Можно | Нельзя |
|---|---|
| Копировать фрагменты из `native/*.html`, менять тексты, ссылки, `name`, `value`, `id` | Придумывать классы `sl-*` и добавлять свои классы |
| Выбирать варианты классами из фрагментов (`sl-btn--primary`, `sl-tag--ok`) | Свои теги и обёртки (`<p>`, `<div>` без класса Sloyka) — вместо них Text, Stack, Grid |
| Повторять строки, пункты, карточки | `style="…"`, свой `<style>`, свой CSS для `.sl-*` (кроме `style`, который ставит сам компонент, — см. `native-no-inline-style` в разделе 6) |
| Свой JS для событий: `addEventListener`, данные, `textContent`, `value`, `hidden`, `slModal.open()`, `slToast.ok()`, поиск `querySelector('.sl-…')`, клон `<template>` с фрагментом | Создавать разметку Sloyka из JS (`innerHTML` с `sl-*`) и менять классы `sl-*` |

**Поведение.** Кнопка открывает окно атрибутом `data-sl-open="<id окна>"`, кнопка с `data-sl-close` закрывает его; Esc, затемнение и «Закрыть» работают сами. Скрипты шлют события, на которые вешается свой код: `sl-open` и `sl-close` (окно), `sl-toggle` (меню, группа), `change` (сегменты), `sl-send` (строка сообщения). Уведомления — `slToast.ok('Сохранено')`, `warn`, `crit`, `info`. Тема — кнопка `data-sl-theme-toggle` или `slTheme.set('dark')`.

**Пример целиком** — `examples/native/` в репозитории: админ-панель на чистом HTML с модальным окном «Добавить пользователя».

**В Storybook** у каждого примера есть панель «Код»: вкладка **React** — как написать на React, вкладка **HTML + CSS** — та же вёрстка нативными компонентами с нужными строками подключения, вкладка **JS компонента** — скрипт поведения, если он нужен.

## 5. Шаблоны и референсы

**Шаблон** — свой вид поверх библиотеки: цвета темы, скругления, размеры отдельных компонентов. Собирается в Storybook на странице «Основа → Мой шаблон» и сохраняется как «Шаблон N». Подключается после стилей:

```tsx
import 'sloyka/styles.css';
import 'sloyka/templates/template-1.css';
```

Шаблон меняет только токены и размеры. Компоненты и их props остаются прежними.

**Референс** — сайт или макет, из которого берётся стиль. Добавляется в Storybook на странице «Референсы» (ссылка или файлы) и сразу даёт шаблон с тем же названием. Полный разбор делает Claude по команде «разбери референсы» (скилл `sloyka-references`).

## 6. Проверка проекта

Три входа, одни и те же правила и сообщения.

**CLI** — встройте в команду сборки (так проверка работает в npm, pnpm и yarn одинаково):

```json
{ "scripts": { "build": "sloyka-check src && vite build" } }
```

```
sloyka-check [папка] [--json] [--allow файл] [--report файл | --no-report]
```

Вывод: `файл:строка правило → совет`. Код выхода: `0` — чисто, `1` — есть нарушения, `2` — ошибка (файл не разобран, плохой файл исключений).

**Отчёт для разработчика Sloyka.** Если есть нарушения, исключения в `sloyka.allow.json` или ошибки разбора, `sloyka-check` сам пишет `sloyka-report.md` в проверяемую папку. В отчёте:
- чего не хватает в библиотеке (исключения и теги без подходящего компонента);
- что исправить в самом проекте;
- полные таблицы нарушений и исключений.

Передайте этот файл разработчику библиотеки. Когда всё чисто, старый отчёт удаляется сам. `--report файл` пишет отчёт в другое место, `--no-report` отключает его.

**ESLint 9:**

```js
// eslint.config.js
import sloyka from 'sloyka/eslint';
export default [sloyka.configs.recommended];
```

Для `.tsx` нужен ваш обычный парсер (`typescript-eslint`).

**Stylelint 16:**

```json
{ "extends": ["sloyka/stylelint"] }
```

| Правило | Что ловит | Пример совета |
|---|---|---|
| `no-native-elements` | свои теги, `createElement('div')`, `styled.div` | `Нативный <button> не допускается. Используйте Button 01.` |
| `no-component-classname-style` | `className`, `style`, `dangerouslySetInnerHTML`, spread-пропсы у компонентов | `Button не принимает className. Внешний вид задаётся пропсами: …` |
| `no-invalid-prop-value` | значение не из списка | `Button: variant="huge" недопустимо. Допустимо: primary · default · ghost · danger.` |
| `no-deep-imports` | `sloyka/dist/…`, `sloyka/src/…` | `Импорт закрыт. Используйте публичные входы: …` |
| `no-sl-css-overrides` | CSS и классы `.sl-*` в коде сайта | `Селектор .sl-btn нацелен на внутренний класс Sloyka.` |

`<html>`, `<head>`, `<body>` разрешены в `app/layout.*`, `app/global-error.*` (Next) и `pages/_document.*`.

**Нативная вёрстка.** `sloyka-check` проверяет и `.html` (вместе со встроенными `<script>`), а также свои `.js` и `.css`. Встройте проверку так же: `"check": "sloyka-check ."` или запускайте `npx sloyka-check .` перед выкладкой.

| Правило | Что ловит | Пример совета |
|---|---|---|
| `native-unknown-class` | класс `sl-*`, которого нет в Sloyka | `Класса sl-btn--huge нет в Sloyka. Возьмите разметку компонента из native/*.html…` |
| `native-own-class` | свой класс | `Свой класс "box" не допускается… Раскладка — Stack 00 или Grid 00 (native/stack.html, native/grid.html).` |
| `native-own-tag` | свой тег или элемент без класса Sloyka прямо на странице, в Stack, Grid, Card, модальном окне | `<p> без класса Sloyka внутри .sl-stack — это своя вёрстка. Используйте Text 00 (native/text.html).` |
| `native-no-inline-style` | атрибут `style` (кроме значений, которые ставит сам компонент: шкала Metric, цвет цифры Stats, координаты и цвета графиков и диаграмм — `--x`, `--y`, `--w`, `--cx`, `--v`, `--c`) | `Атрибут style не допускается…` |
| `native-no-style-tag` | свой `<style>` | `Свой <style> не допускается…` |
| `native-js-markup` | JS создаёт разметку Sloyka или меняет классы `sl-*` (`innerHTML`, `className`, `classList`) | `JS не создаёт и не меняет разметку Sloyka…` |
| `no-deep-imports` | `<script src>` и `<link href>` на закрытые файлы пакета | `Подключайте только sloyka/dist/styles.css, sloyka/templates/*.css и скрипты компонентов sloyka/native/*.js.` |

**Исключения** — только осознанные и временные. Файл `sloyka.allow.json` в корне проекта:

```json
{
  "ignore": [
    { "path": "src/legacy/**", "rules": ["no-native-elements"], "reason": "старая страница, переедет в марте" }
  ]
}
```

`reason` обязателен. Каждое исключение печатается при каждой проверке, чтобы не потерялось. Сейчас исключения понимает только CLI; ESLint и Stylelint их не читают.

## 7. Если правило мешает

1. Проверьте справочник: возможно, нужный вариант уже есть (`variant`, `tone`, `size`, `columns`).
2. Нет — напишите владельцу: какой компонент, где нужен, скриншот или описание.
3. Срочно и временно — исключение в `sloyka.allow.json` с причиной.

## 8. Выпуски и обновления

- Версии по semver: `2.1.0` — новое, `2.0.1` — исправления, `3.0.0` — что-то убрали, переименовали или поменяли правила.
- В каждом выпуске на GitHub и в `CHANGELOG.md` есть раздел «Что нового и где лежит»: **Добавлено / Изменено / Удалено / Нужно поправить в сайтах** — с путём файла, историей в Storybook и строкой импорта.
- Обновление: поменяйте версию в `package.json`, `npm i`, затем `npm run build` — `sloyka-check` покажет, что нужно поправить.
- Откат: верните прежнюю версию в `package.json` и `npm i`.

## 9. Работа с ИИ-агентами

**Claude Code.** Плагин `sloyka` (папка `plugin/`) учит Claude собирать страницы только из компонентов:

```
/plugin marketplace add Grip2287/sloyka-ui
/plugin install sloyka@sloyka
```

**React или HTML + CSS — агент выбирает сам.** Если в запросе есть слово **«Предикат»** (в любой форме: «предикат», «для Предиката»…) или прямо сказано «только HTML и CSS», «без React», агент собирает страницу **нативными компонентами** (раздел 4А). Иначе — React-компонентами. Пример: «я хочу написать модуль для предикат. Создай мне админ панель используя библиотеку sloyka» — агент понимает, что пишет модуль для Предиката, и использует только нативные компоненты. Первой строкой ответа агент говорит, какой способ выбрал.

**Codex, Cursor, GitHub Copilot, Gemini CLI и другие.** В пакете лежит инструкция для агентов: `node_modules/sloyka/agents/sloyka.md` (выбор способа, правила и порядок работы), `node_modules/sloyka/agents/components.md` (React-компоненты и props) и `node_modules/sloyka/agents/native-components.md` (разметка нативных компонентов). Чтобы агент её читал, добавьте в корень своего сайта файл `AGENTS.md`:

```markdown
# AGENTS.md

Интерфейс собирается только из библиотеки Sloyka.
Перед любой правкой интерфейса прочитай и выполняй:
- node_modules/sloyka/agents/sloyka.md — правила и порядок работы
- node_modules/sloyka/agents/components.md — React-компоненты и их props
- node_modules/sloyka/agents/native-components.md — нативные компоненты (HTML + CSS)

Слово «Предикат» или «только HTML и CSS» в запросе — только нативные компоненты.
Перед сдачей: `npx sloyka-check src` (нативная вёрстка — `npx sloyka-check .`; в pnpm — `pnpm exec sloyka-check …`) — ноль нарушений, затем сборка.
```

`AGENTS.md` читают Codex, Cursor, Copilot, Gemini CLI и другие агенты. Если ваш агент использует свой файл (`.cursor/rules`, `.github/copilot-instructions.md`, `GEMINI.md`, `CLAUDE.md`), положите туда те же строки.

Примеры запросов — `docs/PROMPTS.md`, они подходят любому агенту. На просьбу «обнови sloyka» агент сначала показывает, что нового и где лежит, и только потом меняет код.
