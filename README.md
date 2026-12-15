# Sloyka

Библиотека компонентов для операторских панелей и админок. Светлая и тёмная тема, адаптив под телефон, планшет и монитор.

Каждый компонент есть **в двух вариантах с одинаковым видом**: React (Vite, Next.js App Router) и **нативный — HTML + CSS** без React (у компонентов с поведением — свой маленький скрипт). ИИ-агент сам выбирает нативный вариант, если в запросе есть слово «Предикат» или «только HTML и CSS».

Сайт собирается **только из компонентов** Sloyka: свои теги, `className`, `style` и CSS для `.sl-*` запрещены, и это проверяется при сборке. Поэтому все сайты выглядят одинаково и обновляются одной версией пакета.

❓ **Что это, зачем и как начать — [docs/FAQ.md](docs/FAQ.md).** 📘 **Полная инструкция — [docs/GUIDE.md](docs/GUIDE.md).** Примеры запросов к Claude — [docs/PROMPTS.md](docs/PROMPTS.md).

## Быстрый старт

```bash
npm i sloyka@2.0.0     # или: pnpm add sloyka@2.0.0 · yarn add sloyka@2.0.0
```

```tsx
import 'sloyka/styles.css';
import { ThemeProvider, ToastProvider, Shell, Topbar, Nav, PageHeader, Button, ThemeToggle } from 'sloyka';

export function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <Shell
          topbar={<Topbar brand={{ mark: 'П', name: 'Пульт' }}><ThemeToggle /></Topbar>}
          nav={<Nav current="/"><Nav.Item href="/" icon="grid">Объекты</Nav.Item></Nav>}
        >
          <PageHeader title="Объекты" />
          <Button variant="primary" icon="plus">Добавить</Button>
        </Shell>
      </ToastProvider>
    </ThemeProvider>
  );
}
```

Тот же пример нативными компонентами (HTML + CSS):

```html
<link rel="stylesheet" href="node_modules/sloyka/dist/styles.css">
<!-- каркас из node_modules/sloyka/native/shell.html, кнопка из native/button.html -->
<button class="sl-btn sl-btn--primary">Добавить</button>
<script src="node_modules/sloyka/native/shell.js"></script>
```

Все фрагменты — `native/*.html`, справочник — `agents/native-components.md`, подробно — [GUIDE, раздел 4А](docs/GUIDE.md#4а-нативные-компоненты-html--css).

Проверка проекта перед сборкой:

```json
{ "scripts": { "build": "sloyka-check src && vite build" } }
```

Плюс по желанию `sloyka/eslint` и `sloyka/stylelint` — см. GUIDE, раздел 6.

## Что внутри

| Вход | Что это |
|---|---|
| `sloyka` | компоненты 01–35, `useToast`, `useTheme` |
| `sloyka/styles.css` | все стили (один файл) |
| `sloyka/templates/*` | шаблоны темы и готовые страницы: `templates/admin/react/` — админка магазина на React |
| `sloyka/native/templates/admin/*` | та же админка в HTML + CSS |
| `sloyka/components/<имя>/` | один компонент целиком: `<имя>.css` (сам подключает основу `sloyka/index.css`), `<имя>.html`, скрипт `<имя>.js` |
| `sloyka/native/*` | нативные компоненты: фрагменты `*.html`, скрипты поведения `*.js`, `components.json` |
| `sloyka/components.json` | список компонентов, props и допустимых значений |
| `sloyka/browsers` | версии браузеров для сборки сайта: `esbuildTargets()`, `browserslist()` |
| `sloyka-check`, `sloyka/check` | проверка проекта (CLI и API) |
| `sloyka/eslint`, `sloyka/stylelint` | те же правила в редакторе |

## Браузеры

Sloyka открывается и работает и в старых браузерах: на стендах, киосках и рабочих местах, где браузер давно не обновляли.

| Браузер | Минимальная версия | Проверено в настоящем браузере |
|---|---|---|
| Chrome, Edge, Яндекс Браузер, Opera (движок Chromium) | 88 | Chromium 92 (движок Chrome и Edge 92) и Chrome, Edge последних версий |
| Firefox | 84 | Firefox 91 ESR и последней версии |
| Safari / iOS | 14.1 / 14.5 | собирается под эти версии, в браузере не проверялось |

Ниже этих версий Sloyka не работает: там нет нужных CSS-переменных, `gap` у flex и `:is()`.

### Что изменилось в 4.2

Раньше на старом браузере страница оставалась без стилей, а меню и диалоги ломались. Теперь:

- **Один файл стилей без `@layer`.** `sloyka/styles.css` собран без каскадных слоёв, из-за которых старый браузер выбрасывал стили целиком. В новых браузерах вид прежний, пиксель в пиксель.
- **Запасные варианты для новых возможностей CSS:**
  - `color-mix` подключается только там, где браузер его знает, в остальных ровный цвет;
  - у `dvh` есть запасной `vh`;
  - у `@container` есть запасной `@media` по ширине окна;
  - вместо `:has()` атрибут `data-footer`;
  - меню на телефоне и галочки сделаны через `transform`.
- **Фокус виден везде:** обводка поля не зависит от `color-mix`.
- **Диалоги.** `Modal` и `Confirm` работают и там, где нет `<dialog>`.
- **Строка цифр `Stats` на телефоне:** текст уменьшается вместе с шириной экрана и на 320 px не наезжает.
- **Версии браузеров в пакете:** `sloyka/browsers`. Сборка сайта берёт те же версии, что и сама Sloyka.
- **Проверка в браузерах:** `npm run test:compat`. Готовый пакет ставится в тестовое приложение и проверяется в старых и новых браузерах. Если проверка не прошла, CI не выпускает новую версию.
- **Отчёт для разработчика.** `sloyka-check` при ошибке, исключении или нехватке компонента сам создаёт `sloyka-report.md`, а `test:compat` создаёт `compat-results/compat-report.md`. Этот файл можно сразу передать разработчику Sloyka.

### Как настроить проект под нужные браузеры

Главное — две вещи:

1. Подключайте общий файл стилей `import 'sloyka/styles.css'`.
2. Собирайте сайт под те же версии, что и Sloyka. Иначе сборщик сайта может переписать CSS и JS под новые браузеры, и в старом всё сломается.

**Vite:**

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { esbuildTargets } from 'sloyka/browsers';

export default defineConfig({
  plugins: [react()],
  build: { target: esbuildTargets(), cssTarget: esbuildTargets() },
});
```

**Next.js, Webpack, Create React App, Babel, Autoprefixer** читают поле `browserslist` в `package.json`:

```json
{
  "browserslist": ["chrome >= 88", "edge >= 88", "firefox >= 84", "safari >= 14.1", "ios_saf >= 14.5"]
}
```

Тот же список отдаёт `browserslist()` из `sloyka/browsers`, если версии нужны в коде сборки.

**Под один конкретный браузер.** Например, на всех рабочих местах стоит Chrome 92. Укажите его вместо общего списка: в Vite `target: ['chrome92']` и `cssTarget: ['chrome92']`, в `browserslist` пишите `["chrome >= 92"]`. Версию можно ставить только выше нижней границы из таблицы, ниже Sloyka не заработает.

**Только новые браузеры.** Если старых браузеров нет, сборку можно не настраивать: подходят настройки Vite и Next.js по умолчанию.

**HTML без сборщика:** подключите `<link rel="stylesheet" href="…/sloyka/dist/styles.css">` и скрипты нужных компонентов из `sloyka/components/<имя>/<имя>.js`. Больше ничего не нужно.

**Свои стили сайта:**
- подключайте после Sloyka, тогда они перекрывают её без `!important`;
- не заворачивайте их в `@layer`: старый браузер выбросит такие стили целиком.

**Проверить у себя.** Откройте проект в нужном браузере. Если что-то не так, запустите `npx sloyka-check` и передайте разработчику Sloyka созданный `sloyka-report.md`. В репозитории Sloyka браузеры проверяет команда `npm run test:compat`. В CI она быстрая в PR, полная после слияния в `main` и не запускается, если изменились только тексты. Чтобы добавить свой браузер, задайте `SLOYKA_COMPAT_BROWSERS="имя=путь\к\браузеру"`.

Подробно — [GUIDE, «Браузеры»](docs/GUIDE.md).

## Storybook

```bash
npm install
npm run storybook        # http://localhost:6006
```

Каждый компонент показан в двух темах на любой ширине, у каждого есть песочница (Controls) с размером и скруглением, а панель **«Код»** показывает пример на React и тот же пример на HTML + CSS. В npm-пакет Storybook не входит — только в репозитории. Подробно: [GUIDE → Storybook](docs/GUIDE.md#storybook--витрина-компонентов).

**Шаблоны.** В песочнице настройте размер и скругление и нажмите «＋ В шаблон». Цвета — «Основа → Редактор темы». Всё собирается на странице «Основа → Мой шаблон», сохраняется как «Шаблон N» в `templates/`. На сайте: `import 'sloyka/templates/template-1.css'` после стилей. Все шаблоны — «Основа → Все шаблоны».

**Референсы.** «Референсы → Добавить референс»: ссылка или файлы. Шаблон с названием референса создаётся сразу. Подробный разбор по компонентам — команда Claude «разбери референсы».

## Версии

Semver. Каждый выпуск сопровождается заметкой «Что нового и где лежит» (Добавлено / Изменено / Удалено / Нужно поправить в сайтах) в `CHANGELOG.md` и на странице выпуска. Обновление — смена версии и `npm i`; откат — вернуть прежнюю версию.

Версия 0.1.x (HTML + веб-компоненты) сохранена тегом `v0.1.0` и пакетом `@grip2287/sloyka@0.1.0`.

## ИИ-агенты (Codex, Cursor, Copilot, Gemini CLI)

В пакете есть инструкция для агентов: `node_modules/sloyka/agents/sloyka.md` (выбор React или HTML + CSS, правила) и справочники `agents/components.md` и `agents/native-components.md`. Добавьте в корень сайта `AGENTS.md` со ссылкой на них — готовый текст в [GUIDE, раздел 9](docs/GUIDE.md#9-работа-с-ии-агентами). Для работы над самой библиотекой — [AGENTS.md](AGENTS.md).

## Плагин для Claude Code

В `plugin/` лежат скиллы `sloyka` (сборка страниц из компонентов) и `sloyka-references` (разбор референсов).

```
/plugin marketplace add Grip2287/sloyka-ui
/plugin install sloyka@sloyka
```

Справочник компонентов для скилла собирается командой `npm run gen:docs` (после `npm run build`).

## Разработка

```bash
npm run build       # dist/, components.json, проверка
npm test            # модульные тесты
npm run test:all    # сборка + тесты + Storybook + браузерные проверки
```

Браузерные проверки прогоняют каждую историю в двух темах на ширинах 390, 1024 и 1440: горизонтальная прокрутка, обрезанный текст, доступность (axe) и сравнение со скриншотами-эталонами.

## Лицензия

MIT
