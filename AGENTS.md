# AGENTS.md — работа над самой библиотекой Sloyka

Этот файл для ИИ-агентов (Codex, Cursor, Copilot, Gemini CLI, Claude…), которые меняют **репозиторий sloyka-ui**.
Если ты собираешь **сайт** на Sloyka, читай `agents/sloyka.md` (в установленном пакете: `node_modules/sloyka/agents/sloyka.md`).

## Команды
```bash
npm install
npm run build        # dist/, components.json, agents/*.md, native/ (нативные компоненты), проверка
npm test             # модульные тесты (нужен build)
npm run storybook    # витрина http://localhost:6006
npm run test:all     # build + тесты + Storybook + Playwright (скриншоты, axe, переполнение)
npm run gen:docs     # справочник скилла Claude из components.json
npm run new:component -- <Name> <NN> "<Группа>" [--script]   # новый компонент сразу в двух вариантах
```

## Где что
- `components/<имя>/` — всё о компоненте в одной папке:
  - `<Имя>.tsx` — React-компонент (TypeScript), помечен `defineMeta` (номер, группа, props, разрешённые дети) — из этого генерируется `components.json`;
  - `<имя>.css` — стили: начинается с `@import "../../index.css"`, правила в `@layer sl.components`, только токены `--sl-*`;
  - `<имя>.html` — нативная разметка всех компонентов папки, **генерируется** из React при `npm run build` (руками не править; тест сверяет);
  - `<имя>.js` — скрипт поведения нативного варианта, если нужен (без импортов, слушатели на `document`);
  - `<Имя>.stories.tsx` — истории Storybook.
- `index.css` (в корне) — основа для всех компонентов: порядок слоёв, шрифт, токены светлой и тёмной темы, сброс, база. `fonts/` — шрифт Inter.
- `index.ts` (в корне) — вход React-пакета; `src/core/` — `defineMeta`, `pick`, `cx`, ссылки. `src/styles.css` — сборка общего `dist/styles.css` (порядок подключения важен, новое — в конец).
- `src/native/samples.tsx` — примеры для нативных компонентов: из них `scripts/gen-native.js` через `renderToStaticMarkup` получает `components/<имя>/<имя>.html`, копии `native/*.html` и `native/*.js` (прежние пути), `native/components.json` и `agents/native-components.md`. `src/native/format.js` — оформление разметки (генератор и панель «Код» в Storybook).
- `tests/e2e/__screenshots__/win32` — эталоны.
- `.storybook/manager.tsx` — панель «Код»: React-код примера и тот же пример в HTML + CSS.
- `src/check/` — `sloyka-check`, ESLint и Stylelint (общий модуль правил); `tests/check/fixtures/{good,bad}`.
- `templates/` — шаблоны темы; `references/` — референсы; `plugin/` — скиллы Claude; `agents/` — инструкция для агентов на сайтах.
- `examples/vite`, `examples/next` — сайты-примеры (зависимость `file:../..`).
- `scripts/release-notes.js` — заметки «Что нового и где лежит»; `.changeset/` — описания изменений.

## Правила
- **Каждый компонент — в двух вариантах: React и нативный (HTML + CSS).** Новый компонент создавай командой `npm run new:component` (она заводит папку `components/<имя>/` с React-компонентом, CSS, историей, а также тест и нативный пример; `--script` — заготовку скрипта поведения). Меняешь разметку или поведение React-компонента — обнови пример в `src/native/samples.tsx` и, если есть, скрипт `components/<имя>/<имя>.js` с тестом в `tests/unit/native.test.js`. Без нативного варианта сборка падает.
- Стили общие: классы `sl-*` описываются один раз в `components/<имя>/<имя>.css` и подходят обоим вариантам; общая основа — в `index.css`. Поведение, которое React даёт состоянием, в нативном варианте даёт скрипт компонента (те же клавиши, фокус, aria-атрибуты).
- **Вид компонентов меняется только с одобрения владельца** по скриншотам (светлая и тёмная тема рядом). Не обновляй эталоны (`--update-snapshots`) без его прямого «да».
- Компоненты не принимают `className`, `style` и `...rest`; варианты — только перечисленные props (`pick` из `src/core/props.ts`). Новому prop — метаданные в `defineMeta`.
- `'use client'` — только у модулей с хуками и обработчиками.
- Изменение для пользователей пакета → файл в `.changeset/` (`npx changeset`): `patch` — исправление, `minor` — новое, `major` — удалено или переименовано.
- TDD: сначала падающий тест, потом код. Перед коммитом: `npm run build && npm test && npx tsc --noEmit`.
- Тексты интерфейса и сообщений — по-русски.
- Не публикуй и не пушь без просьбы владельца. Выпуск делает GitHub Actions (PR «Version Packages» → слияние → npm).
