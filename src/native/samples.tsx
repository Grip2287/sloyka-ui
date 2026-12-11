// Примеры для нативных компонентов (HTML + CSS). Из них scripts/gen-native.js получает разметку через
// renderToStaticMarkup — поэтому нативный HTML всегда совпадает с тем, что выдаёт React-компонент.
// У каждого компонента из components.json должен быть хотя бы один пример (tests/unit/native.test.js).
import type { ReactNode } from 'react';
import {
  Icon, Text, Stack, Grid, Page, Section, Link, Image, Form, Button, ButtonGroup, Field, HiddenField, FileInput, Fieldset, Search, Select, Textarea, Compose,
  Segmented, Switch, Checkbox, Radio, RadioGroup, Tag, Count, Chip, Status, StatusPill, Card, KeyValue, Metric,
  LinkCard, Steps, Banner, Stats, List, Row, Group, Disclosure, Table, Empty, Dropzone, PageHeader, Toolbar, Topbar,
  StatusBar, DockButton, Menu, Picker, Tile, Window, Modal, Tooltip, Login, Nav, Shell, ThemeProvider, ThemeToggle,
  LineChart, AreaChart, BarChart, TrendCard, DonutChart, ShareBar,
  Tabs, Breadcrumbs, Pagination, Spinner, Skeleton, DatePicker, Confirm, CodeBlock, Secret, Command, FileList, Timeline,
  Header,
  Footer,
} from '../../index';
import { DAYS, NET, HOURS, CPU, EVENTS, DATES, DEVICES, STORAGE } from '../../components/chart/demo';
import { themeScriptSource } from '../../components/theme/ThemeScript';

/** Для генератора: иконки для скриптов (`__SL_ICON_<имя>__`) и текст theme-head.js. */
export { Icon, themeScriptSource };

export interface NativeSample {
  /** Название варианта, по-русски. */
  title: string;
  node: ReactNode;
  /** Правка готовой разметки: например, скрыть панель, которую открывает скрипт. */
  post?: (html: string) => string;
}

export interface NativeScript {
  /** Файл в components/<папка>/ и в пакете sloyka/native/. */
  file: string;
  /** Что делает скрипт и какие атрибуты и события у него есть. */
  about: string;
  /** Скрипты других компонентов, без которых этот не работает (подключать раньше). */
  needs?: string[];
}

const noop = () => {};
/** Меню в закрытом виде: панель есть в разметке, но скрыта; её открывает menu.js. */
const hidePopover = (html: string) => html
  .replace('sl-menu__trigger is-open', 'sl-menu__trigger')
  .replace('aria-expanded="true"', 'aria-expanded="false"')
  .replace('class="sl-menu sl-menu--popover"', 'class="sl-menu sl-menu--popover" hidden');
/** Подсказка в скрытом виде: её показывает tooltip.js при наведении и фокусе. */
const hideTooltip = (html: string) => html
  .replace(/<span class="sl-tooltip-host" aria-describedby="[^"]*">/, '<span class="sl-tooltip-host">')
  .replace('<span class="sl-tooltip" role="tooltip"', '<span class="sl-tooltip" role="tooltip" hidden');
const withTheme = (n: ReactNode) => <ThemeProvider>{n}</ThemeProvider>;

/** Сегодняшний день для date-picker.js: в примере он задан, чтобы разметка не зависела от даты сборки. */
const withToday = (html: string) => html.replace('<div class="sl-date', '<div data-today="2026-11-30" class="sl-date');
/** Окно подтверждения закрыто: его открывает modal.js по кнопке, confirm.js следит за полем и главной кнопкой. */
const confirmPost = (html: string, id: string, require?: string) => {
  let out = html
    .replace(/<button class="sl-btn([^"]*)">/, `<button class="sl-btn$1" type="button" data-sl-open="${id}">`)
    .replace('<dialog class="sl-modal sl-confirm"', `<dialog class="sl-modal sl-confirm" id="${id}"`)
    .replace('<button type="button" class="sl-btn sl-btn--ghost">', '<button type="button" class="sl-btn sl-btn--ghost" data-sl-close="">');
  if (require) out = out.replace('<input class="sl-input"', `<input class="sl-input" data-sl-require="${require}"`);
  return out;
};

const TOPBAR = <Topbar brand={{ mark: 'П', name: 'Пульт' }} title="Объекты"><ThemeToggle /></Topbar>;
const SITE_LINKS = [{ label: 'Главная', href: '/', current: true }, { label: 'Возможности', href: '/features' }, { label: 'Цены', href: '/prices' }, { label: 'Контакты', href: '/contacts' }];
const NAV = (
  <Nav current="/">
    <Nav.Section title="Мониторинг" />
    <Nav.Item href="/" icon="grid">Объекты</Nav.Item>
    <Nav.Item href="/journal" icon="journal" count={3}>Журнал</Nav.Item>
  </Nav>
);

/** Скрипты компонентов: подключаются только там, где компонент есть на странице. */
export const SCRIPTS: Record<string, NativeScript> = {
  Modal: { file: 'modal.js', about: 'Открывает окно кнопкой с `data-sl-open="<id окна>"`, закрывает кнопкой «Закрыть», любой кнопкой с `data-sl-close`, клавишей Esc и щелчком по затемнению. Фокус уходит в окно и возвращается на кнопку. Из своего кода: `slModal.open(id)`, `slModal.close(id)`; события `sl-open` и `sl-close` на `<dialog>`.' },
  Menu: { file: 'menu.js', about: 'Кнопка `.sl-menu__trigger` открывает и закрывает меню; Esc, щелчок снаружи и выбор пункта закрывают его. Событие `sl-toggle` (`detail.open`) на `.sl-menu-anchor`.' },
  ThemeToggle: { file: 'theme.js', about: 'Кнопка `data-sl-theme-toggle` переключает светлую и тёмную тему и запоминает выбор в `localStorage` (`sl-theme`). Для страницы без мигания подключите в `<head>` файл `theme-head.js`.' },
  ThemeScript: { file: 'theme-head.js', about: 'Ставится в `<head>` до стилей: читает сохранённую тему и сразу ставит `data-theme` на `<html>`, без мигания.' },
  ThemeProvider: { file: 'theme.js', about: 'В нативной вёрстке провайдер не нужен: `theme.js` и `theme-head.js` делают то же самое.' },
  ToastProvider: { file: 'toast.js', about: 'Показывает уведомления: `slToast.ok(text, { title, duration })`, а также `warn`, `crit`, `info`. `crit` не скрывается сам, остальные — через 5 с. Возвращает `{ close }`.' },
  Group: { file: 'group.js', about: 'Щелчок по заголовку группы сворачивает и разворачивает её. Событие `sl-toggle` (`detail.collapsed`) на `.sl-group`.' },
  Tooltip: { file: 'tooltip.js', about: 'Подсказка появляется при наведении и фокусе, Esc её скрывает.' },
  Segmented: { file: 'segmented.js', about: 'Выбор сегмента щелчком и стрелками. Событие `change` (`detail.value`) на `.sl-segmented`; значение — атрибут `value` кнопки.' },
  FileInput: { file: 'file-input.js', about: 'Поле — зона сброса файлов: при перетаскивании у `.sl-field` класс `sl-field--drop`, сброшенные файлы попадают в поле и уходят с формой. В одиночное поле несколько файлов не принимаются: статус `.sl-file-status` показывает ошибку, прежний выбор остаётся. Отключённое поле (и поле в отключённом `fieldset`) сброс игнорирует. Статус называет выбранные файлы. Событие `sl-file-drop` (`detail.files`, `detail.accepted`) на `.sl-field`.' },
  Compose: { file: 'compose.js', about: 'Enter или кнопка отправляют текст: событие `sl-send` (`detail.value`) на `.sl-compose`, поле очищается. Пустой текст не отправляется.' },
  Shell: { file: 'shell.js', about: 'Меню на телефоне: кнопка в верхней панели открывает и закрывает его, Esc, затемнение и выбор пункта закрывают. Без скрипта меню открывается ссылкой `#sl-nav`.' },
  Tabs: { file: 'tabs.js', about: 'Щелчок и стрелки ← →, Home, End переключают вкладки и показывают нужную панель (у остальных `hidden`). Событие `change` (`detail.value`) на `.sl-tabs-box`; значение — атрибут `value` вкладки.' },
  Header: { file: 'header.js', about: 'Кнопка «Меню» на телефоне показывает и прячет разделы шапки (атрибут `data-open` на `.sl-header`, `aria-expanded` на кнопке). Esc и переход по разделу закрывают меню.' },
  Breadcrumbs: { file: 'breadcrumbs.js', about: 'Кнопка «…» на узком месте раскрывает весь путь (класс `is-open` на `.sl-crumbs`).' },
  DatePicker: { file: 'date-picker.js', about: 'Поле открывает календарь, Esc и щелчок снаружи закрывают. Листание месяцев, выбор дня стрелками, готовые периоды. Одна дата выбирается щелчком, период — двумя щелчками и «Применить». Сегодняшний день — атрибут `data-today` у `.sl-date` (без него — текущая дата). Событие `change` на `.sl-date`: `detail.value` — строка «ГГГГ-ММ-ДД» или `{ from, to }`; скрытые поля формы обновляются.' },
  Confirm: { file: 'confirm.js', needs: ['modal.js'], about: 'Работает вместе с `modal.js`: тот открывает окно кнопкой `data-sl-open` и закрывает. Поле с `data-sl-require` включает главную кнопку, когда введён нужный текст. Главная кнопка шлёт событие `sl-confirm` на `<dialog>` и закрывает окно.' },
  CodeBlock: { file: 'code.js', about: 'Кнопка `data-sl-copy` копирует код, команду или секрет и на 1,5 с показывает «Скопировано». Кнопка `data-sl-reveal` показывает и прячет секрет (значение — в `data-value`).' },
  Secret: { file: 'code.js', about: 'Кнопка «Показать» открывает и прячет значение (`data-value`), вторая кнопка копирует его. См. CodeBlock.' },
  Command: { file: 'code.js', about: 'Кнопка копирует команду. См. CodeBlock.' },
  Window: { file: 'window.js', about: 'Кнопка «Закрыть» прячет окно (`hidden`) и шлёт событие `sl-close` на `.sl-window`.' },
};

export const SAMPLES: Record<string, NativeSample[]> = {
  // 00 · Основа
  Form: [
    { title: 'Форма', node: <Form action="/save" method="post"><Field label="Название" name="title" /><Button variant="primary" type="submit">Сохранить</Button></Form> },
    { title: 'Серверная форма с CSRF-токеном', node: <Form action="/save" method="post" encType="multipart/form-data"><HiddenField name="csrf" value="t0k3n" /><Field label="Название" name="title" required /><Button variant="primary" type="submit">Сохранить</Button></Form> },
  ],
  Grid: [
    { title: 'Сетка на 3 колонки', node: <Grid columns="3" gap="3"><Text>Первая</Text><Text>Вторая</Text><Text>Третья</Text></Grid> },
    { title: 'Автосетка карточек', node: <Grid columns="auto" min="sm"><Text>Ячейка</Text><Text>Ячейка</Text></Grid> },
  ],
  Icon: [{ title: 'Иконка', node: <Icon name="bell" /> }, { title: 'Иконка 20 px', node: <Icon name="bell" size="20" /> }],
  Image: [{ title: 'Картинка', node: <Image src="/photo.jpg" alt="Вид на КПП" width={320} height={180} radius="md" /> }],
  Link: [{ title: 'Ссылка', node: <Link href="/journal">Журнал</Link> }, { title: 'Внешняя ссылка', node: <Link href="https://example.com" external>Сайт</Link> }],
  Section: [
    { title: 'Раздел с якорем', node: <Section id="funnel" label="Воронка заявок" measure="count"><Text>Содержимое раздела</Text></Section> },
    { title: 'Журнал', node: <Section label="Обсуждение" role="log" focusable><Text>Запись журнала</Text></Section> },
  ],
  Page: [{ title: 'Страница', node: <Page width="narrow"><Text as="page">Настройки</Text></Page> }],
  Stack: [
    { title: 'Столбик', node: <Stack gap="2"><Text>Первая строка</Text><Text>Вторая строка</Text></Stack> },
    { title: 'Ряд с разносом', node: <Stack direction="row" justify="between" align="center"><Text>Слева</Text><Button>Справа</Button></Stack> },
  ],
  Text: [
    { title: 'Заголовок страницы', node: <Text as="page">Объекты</Text> },
    { title: 'Заголовок раздела', node: <Text as="section">Камеры</Text> },
    { title: 'Текст', node: <Text>Обычный текст</Text> },
    { title: 'Приглушённый мелкий', node: <Text as="small" tone="muted">Обновлено 5 минут назад</Text> },
  ],
  ThemeProvider: [{ title: 'Провайдер темы', node: <Text>В нативной вёрстке не нужен — см. скрипт theme.js</Text> }],
  ThemeScript: [{ title: 'Тема без мигания', node: <Text>В &lt;head&gt;: &lt;script src="sloyka/native/theme-head.js"&gt;&lt;/script&gt;</Text> }],
  ThemeToggle: [{ title: 'Переключатель темы', node: withTheme(<ThemeToggle />) }],

  // 01 · Кнопки
  Button: [
    { title: 'Главная', node: <Button variant="primary" icon="plus">Добавить</Button> },
    { title: 'Обычная', node: <Button>Отмена</Button> },
    { title: 'Прозрачная', node: <Button variant="ghost">Подробнее</Button> },
    { title: 'Опасная', node: <Button variant="danger">Удалить</Button> },
    { title: 'Маленькая', node: <Button size="sm">Ещё</Button> },
    { title: 'Только иконка', node: <Button iconOnly icon="refresh" aria-label="Обновить" /> },
    { title: 'Ссылка-кнопка', node: <Button href="/journal">Журнал</Button> },
    { title: 'Отключена', node: <Button disabled>Недоступно</Button> },
  ],
  ButtonGroup: [{ title: 'Группа кнопок', node: <ButtonGroup direction="row"><Button>Отмена</Button><Button variant="primary">Сохранить</Button></ButtonGroup> }],

  // 02 · Поля ввода
  Compose: [{ title: 'Строка сообщения', node: <Compose onSend={noop} placeholder="Сообщение оператору" /> }],
  Field: [
    { title: 'Поле', node: <Field label="Имя пользователя" name="name" placeholder="Иван Петров" /> },
    { title: 'С подсказкой', node: <Field label="Почта" type="email" name="email" hint="Для уведомлений" /> },
    { title: 'С ошибкой', node: <Field label="Пароль" type="password" name="password" error="Не короче 8 символов" /> },
    { title: 'Число с границами', node: <Field label="Сумма, ₽" type="number" name="sum" min={0} max={1000000} step="any" required /> },
    { title: 'Дата', node: <Field label="Дата заявки" type="date" name="day" min="2026-01-01" max="2026-12-31" required /> },
    { title: 'Дата и время', node: <Field label="Начало смены" type="datetime-local" name="start" /> },
  ],
  HiddenField: [{ title: 'Скрытое поле', node: <HiddenField name="csrf" value="t0k3n" /> }],
  FileInput: [
    { title: 'Файл', node: <FileInput label="Договор" name="contract" accept=".pdf,.docx" hint="PDF или DOCX, до 10 МБ" required /> },
    { title: 'Несколько фото', node: <FileInput label="Фото объекта" name="photos" accept="image/*" multiple /> },
    { title: 'С ошибкой', node: <FileInput label="Скан паспорта" name="scan" error="Файл больше 10 МБ" /> },
  ],
  Search: [{ title: 'Поиск', node: <Search placeholder="Найти объект" /> }],
  Fieldset: [
    { title: 'Группа полей', node: <Fieldset legend="Контакты"><Field label="Почта" type="email" name="email" /><Field label="Телефон" type="tel" name="phone" /></Fieldset> },
    { title: 'Отключённая группа', node: <Fieldset legend="Предпросмотр" disabled><Field label="Название" name="title" /><FileInput label="Вложение" name="doc" /><Button type="button">Проверить</Button></Fieldset> },
  ],
  Select: [
    { title: 'Список', node: <Select label="Класс" name="kind" options={[{ value: 'video', label: 'Видео' }, { value: 'door', label: 'Дверь' }]} /> },
    { title: 'Несколько значений', node: <Select label="Метки" name="tags" multiple defaultValue={['video', 'alarm']} options={[{ value: 'video', label: 'Видео' }, { value: 'door', label: 'Дверь' }, { value: 'alarm', label: 'Тревога' }]} /> },
  ],
  Textarea: [{ title: 'Многострочное поле', node: <Textarea label="Комментарий" name="note" /> }],

  // 03 · Переключатели
  Checkbox: [
    { title: 'Флажок', node: <Checkbox name="agree" defaultChecked>Получать отчёты</Checkbox> },
    { title: 'Флажок со значением', node: <Checkbox name="ids" value="17" defaultChecked>Заявка 17</Checkbox> },
  ],
  Radio: [{ title: 'Переключатель', node: <Radio name="mode" value="auto" defaultChecked>Автоматически</Radio> }],
  RadioGroup: [{ title: 'Группа переключателей', node: <RadioGroup name="period" defaultValue="day" aria-label="Период"><Radio value="day">День</Radio><Radio value="week">Неделя</Radio></RadioGroup> }],
  Segmented: [{ title: 'Сегменты', node: <Segmented aria-label="Период" options={[{ value: 'day', label: 'День' }, { value: 'week', label: 'Неделя' }, { value: 'month', label: 'Месяц' }]} /> }],
  Switch: [{ title: 'Тумблер', node: <Switch name="live" defaultChecked>Принимать данные</Switch> }],

  // 04 · Теги и счётчики
  Chip: [{ title: 'Фильтр-чип', node: <Chip icon="filter" count={4}>Тревоги</Chip> }],
  Count: [{ title: 'Счётчик', node: <Count>12</Count> }, { title: 'Залитый счётчик', node: <Count solid>3</Count> }],
  Tag: [
    { title: 'Тег', node: <Tag>Видео</Tag> },
    { title: 'Тег «норма»', node: <Tag tone="ok">В сети</Tag> },
    { title: 'Тег «внимание»', node: <Tag tone="warn">Медленно</Tag> },
    { title: 'Тег «авария»', node: <Tag tone="crit">Нет связи</Tag> },
  ],

  // 05 · Статусы
  Status: [
    { title: 'Статус', node: <Status tone="ok">На связи</Status> },
    { title: 'Статус с пометкой', node: <Status tone="warn" note="2 мин">Задержка</Status> },
  ],
  StatusPill: [{ title: 'Статус-плашка', node: <StatusPill tone="crit">Авария</StatusPill> }],

  // 06 · Карточка объекта
  Card: [{
    title: 'Карточка объекта',
    node: (
      <Card accent="ok">
        <Card.Head title="КПП-1" subtitle="ул. Заводская, 12" icon="shield" />
        <KeyValue items={[['Состояние', <Status tone="ok">На связи</Status>], ['Камер', '4']]} />
        <Card.Foot><Button size="sm">Открыть</Button></Card.Foot>
      </Card>
    ),
  }, { title: 'Карточка-ссылка', node: <Card href="/objects/1"><Card.Head title="Склад" subtitle="Корпус Б" /></Card> },
  { title: 'Секция с якорем (#analytics-details)', node: <Card id="analytics-details"><Card.Head title="Предложения" subtitle="За декабрь" /><KeyValue items={[['Подано', '42'], ['Утверждено', '17']]} /></Card> }],
  'Card.Head': [{ title: 'Шапка карточки', node: <Card><Card.Head title="КПП-2" subtitle="Въезд" aside={<Tag tone="warn">Медленно</Tag>} /></Card> }],
  'Card.Foot': [{ title: 'Низ карточки', node: <Card><Card.Head title="КПП-3" /><Card.Foot><Status tone="off">Выключен</Status><Button size="sm">Включить</Button></Card.Foot></Card> }],
  KeyValue: [{ title: 'Пары «название — значение»', node: <KeyValue items={[['Адрес', '10.0.0.1'], ['Порт', '9100']]} /> }],

  // 07 · Карточка показателя
  Metric: [{ title: 'Показатель', node: <Metric label="Загрузка канала" value={72} note="за час" /> }],

  // 08 · Карточки-ссылки и шаги
  LinkCard: [{ title: 'Карточка-ссылка', node: <LinkCard href="/help" icon="help" title="Справка" text="Как подключить камеру" /> }],
  Steps: [{ title: 'Шаги', node: <Steps items={[{ title: 'Подключите', text: 'Кабель к порту 1' }, { title: 'Проверьте', text: 'Статус «На связи»' }]} /> }],

  // 09 · Баннеры
  Banner: [{ title: 'Баннер', node: <Banner tone="warn" title="Две камеры без связи"><Banner.Item action={<Button size="sm">Открыть</Button>}>КПП-2, въезд</Banner.Item></Banner> }],
  'Banner.Item': [{ title: 'Строка баннера', node: <Banner tone="crit" title="Авария"><Banner.Item>Склад, корпус Б</Banner.Item></Banner> }],

  // 10 · Сводка цифрами
  Stats: [{ title: 'Сводка', node: <Stats items={[{ label: 'Всего', value: 24 }, { label: 'В сети', value: 21, tone: 'ok' }, { label: 'Авария', value: 1, tone: 'crit' }]} /> }],

  // 11 · Список с группами
  List: [{
    title: 'Список с группой',
    node: (
      <List>
        <Group title="Камеры" count={2}>
          <Row title="КПП-1" status={<Status tone="ok">На связи</Status>} href="/cam/1" chevron />
          <Row title="КПП-2" status={<Status tone="crit">Нет связи</Status>} href="/cam/2" chevron current />
        </Group>
      </List>
    ),
  }],
  Group: [{ title: 'Свёрнутая группа', node: <List><Group title="Двери" count={1} defaultCollapsed><Row title="Вход А" /></Group></List> }],
  Row: [{ title: 'Строка-ссылка', node: <List><Row title="КПП-1" href="/cam/1" chevron status={<StatusPill tone="ok">Норма</StatusPill>} /></List> }],

  // 12 · Раскрывающиеся разделы
  Disclosure: [{ title: 'Раскрывающийся раздел', node: <Disclosure title="Дополнительно"><Text>Скрытые настройки</Text></Disclosure> }],

  // 13 · Таблица
  Table: [{
    title: 'Таблица',
    node: (
      <Table rowKey="id"
        columns={[{ key: 'name', title: 'Объект' }, { key: 'state', title: 'Состояние', render: (r: { state: string }) => <Status tone={r.state === 'ok' ? 'ok' : 'crit'}>{r.state === 'ok' ? 'На связи' : 'Нет связи'}</Status> }, { key: 'ip', title: 'Адрес', align: 'right' }]}
        rows={[{ id: 1, name: 'КПП-1', state: 'ok', ip: '10.0.0.1' }, { id: 2, name: 'КПП-2', state: 'crit', ip: '10.0.0.2' }]} />
    ),
  }, {
    title: 'Сортировка колонок ссылками',
    node: (
      <Table rowKey="id" sort={{ key: 'sum', direction: 'descending' }}
        columns={[{ key: 'name', title: 'Объект', sortHref: '?sort=name' }, { key: 'sum', title: 'Сумма, ₽', align: 'right', sortHref: '?sort=sum' }]}
        rows={[{ id: 1, name: 'КПП-1', sum: '12 400' }, { id: 2, name: 'КПП-2', sum: '3 150' }]} />
    ),
  }],

  // 14 · Пустое состояние и загрузка файла
  Dropzone: [{ title: 'Загрузка файла', node: <Dropzone icon="upload" title="Перетащите файл" text="или выберите на компьютере" action={<Button size="sm">Выбрать</Button>} /> }],
  Empty: [{ title: 'Пусто', node: <Empty icon="pulse" title="Событий нет" text="Здесь появятся тревоги" /> }],

  // 15 · Заголовок страницы и панель фильтров
  PageHeader: [{ title: 'Заголовок страницы', node: <PageHeader title="Объекты" aside={<Count>24</Count>} /> }],
  Toolbar: [{
    title: 'Панель фильтров',
    node: <Toolbar><Search aria-label="Поиск объекта" /><Toolbar.End><Button variant="primary" icon="plus">Добавить</Button></Toolbar.End></Toolbar>,
  }],
  'Toolbar.End': [{ title: 'Правая часть панели', node: <Toolbar><Toolbar.End><Button>Экспорт</Button></Toolbar.End></Toolbar> }],

  // 16 · Верхняя панель
  Topbar: [{ title: 'Верхняя панель', node: withTheme(TOPBAR) }],

  // 17 · Строка состояния и плавающие кнопки
  DockButton: [{ title: 'Плавающая кнопка', node: <DockButton icon="chat" chevron="up">Чат</DockButton> }],
  StatusBar: [{ title: 'Строка состояния', node: <StatusBar items={[{ label: 'Объектов', value: '24' }, { label: 'Тревог', value: '1' }]} system={{ tone: 'ok', text: 'Работает' }} /> }],

  // 18 · Меню аккаунта
  Menu: [
    {
      title: 'Меню с кнопкой',
      node: (
        <Menu trigger={{ label: 'Меню аккаунта', initials: 'ИП' }} header={{ name: 'Иван Петров', role: 'Оператор' }} defaultOpen>
          <Menu.Item icon="user" href="/profile">Профиль</Menu.Item>
          <Menu.Separator />
          <Menu.Item icon="power" danger>Выйти</Menu.Item>
        </Menu>
      ),
      post: hidePopover,
    },
    { title: 'Меню-панель', node: <Menu header={{ name: 'Иван Петров' }}><Menu.Item icon="key">Сменить пароль</Menu.Item></Menu> },
  ],
  'Menu.Item': [{ title: 'Пункт меню', node: <Menu><Menu.Item icon="user" href="/profile">Профиль</Menu.Item><Menu.Item icon="power" danger>Выйти</Menu.Item></Menu> }],
  'Menu.Separator': [{ title: 'Разделитель', node: <Menu><Menu.Item>Первый</Menu.Item><Menu.Separator /><Menu.Item>Второй</Menu.Item></Menu> }],

  // 19 · Выбор из плиток
  Picker: [{ title: 'Выбор плитки', node: <Picker title="Тип объекта"><Tile selected note="4 шт.">Камера</Tile><Tile>Дверь</Tile><Tile disabled>Датчик</Tile></Picker> }],
  Tile: [{ title: 'Плитка-ссылка', node: <Picker title="Разделы"><Tile href="/cams">Камеры</Tile></Picker> }],

  // 20 · Плавающее окно
  Window: [{ title: 'Плавающее окно', node: <Window title="Чат" icon="chat" onClose={noop} footer={<Compose onSend={noop} />}><Text>Сообщений пока нет</Text></Window> }],

  // 21 · Модальное окно
  Modal: [{
    title: 'Модальное окно (кнопка + окно)',
    node: (
      <>
        <Button variant="primary" icon="plus">Добавить пользователя</Button>
        <Modal title="Новый пользователь" defaultOpen
          footer={<><Button variant="ghost">Отменить</Button><Button variant="primary">Сохранить</Button></>}>
          <Field label="Имя пользователя" name="name" />
          <Field label="Почта" type="email" name="email" />
        </Modal>
      </>
    ),
    // Связь кнопки и окна — data-атрибуты для modal.js (у React их заменяет состояние open).
    post: (html) => html
      .replace('<button class="sl-btn sl-btn--primary">', '<button class="sl-btn sl-btn--primary" type="button" data-sl-open="user-modal">')
      .replace('<dialog class="sl-modal"', '<dialog class="sl-modal" id="user-modal"')
      .replace('<button class="sl-btn sl-btn--ghost">Отменить', '<button class="sl-btn sl-btn--ghost" type="button" data-sl-close="">Отменить'),
  }],

  // 22 · Уведомления и подсказка
  ToastProvider: [{ title: 'Место для уведомлений', node: <Text>Разметку уведомлений создаёт toast.js: slToast.ok('Сохранено')</Text> }],
  Tooltip: [{ title: 'Подсказка', node: <Tooltip text="Обновить список" defaultOpen><Button iconOnly icon="refresh" aria-label="Обновить" /></Tooltip>, post: hideTooltip }],

  // 23 · Карточка входа
  Login: [{ title: 'Вход', node: <Login brand={{ mark: 'П', name: 'Пульт' }} onSubmit={noop} /> }],

  // 24 · Боковое меню и каркас
  Nav: [{ title: 'Боковое меню', node: NAV }, { title: 'Рейл', node: <Nav rail current="/"><Nav.Item href="/" icon="grid">Объекты</Nav.Item></Nav> }],
  'Nav.Item': [{ title: 'Пункт меню', node: <Nav><Nav.Item href="/users" icon="users" count="2">Пользователи</Nav.Item></Nav> }],
  'Nav.Section': [{ title: 'Заголовок раздела меню', node: <Nav><Nav.Section title="Настройки" /></Nav> }],
  'Nav.Group': [{
    title: 'Сворачиваемая группа',
    node: (
      <Nav current="/roles">
        <Nav.Item href="/" icon="grid">Объекты</Nav.Item>
        <Nav.Group title="Настройки" icon="settings">
          <Nav.Item href="/users" icon="users">Пользователи</Nav.Item>
          <Nav.Item href="/roles" icon="shield">Роли</Nav.Item>
        </Nav.Group>
        <Nav.Group title="Отчёты" icon="chart">
          <Nav.Item href="/reports/day" icon="calendar">За день</Nav.Item>
        </Nav.Group>
      </Nav>
    ),
  }],
  Shell: [
    { title: 'Каркас админки', node: withTheme(<Shell topbar={TOPBAR} nav={NAV}><PageHeader title="Объекты" /></Shell>) },
    { title: 'Каркас с подвалом', node: withTheme(<Shell topbar={TOPBAR} nav={NAV} footer={<Footer text="© 2026 «Пульт» · версия 4.2.0" links={[{ label: 'Помощь', href: '/help' }]} />}><PageHeader title="Объекты" /></Shell>) },
  ],

  // 25 · Графики (подсказки при наведении — на CSS, скрипт не нужен)
  LineChart: [{ title: 'Линейный график', node: <LineChart title="Трафик сети" note="За 7 дней, Гбит/с" labels={DAYS} series={NET} unit=" Гбит/с" /> }],
  AreaChart: [{ title: 'График с областью и порогом', node: <AreaChart title="Загрузка процессора" note="За 24 ч, %" labels={HOURS} values={CPU} name="Загрузка" unit=" %" threshold={80} thresholdLabel="порог 80 %" /> }],
  BarChart: [{ title: 'Столбчатый график', node: <BarChart title="События" note="За 14 дней" labels={DATES} values={EVENTS} name="Событий" /> }],
  TrendCard: [{ title: 'Плитка со спарклайном', node: <TrendCard label="Камер в сети" value={128} delta="+4" deltaTone="ok" note="за неделю" values={[120, 122, 121, 124, 125, 124, 126, 127, 126, 128, 127, 128]} /> }],

  // 26 · Диаграммы
  DonutChart: [{ title: 'Кольцевая диаграмма', node: <DonutChart title="Устройства по состоянию" items={DEVICES} totalLabel="устройств" /> }],
  ShareBar: [{ title: 'Полоса долей', node: <ShareBar title="Хранилище" note="8 ТБ" total={8} unit=" ТБ" items={STORAGE} /> }],

  // 27 · Вкладки
  Tabs: [{ title: 'Вкладки', node: <Tabs aria-label="Разделы объекта" items={[
    { value: 'overview', label: 'Обзор', content: <Text>Состояние объекта и последние события.</Text> },
    { value: 'cams', label: 'Камеры', count: 4, content: <Text>Четыре камеры, все на связи.</Text> },
    { value: 'events', label: 'События', count: 3, tone: 'crit', content: <Text>Три события требуют внимания.</Text> },
    { value: 'access', label: 'Доступ', content: <Text>Кто может смотреть и управлять.</Text> },
  ]} /> }],

  // 28 · Навигация по страницам
  Breadcrumbs: [
    { title: 'Хлебные крошки', node: <Breadcrumbs items={[{ label: 'Объекты', href: '/', icon: 'home' }, { label: 'Москва', href: '/msk' }, { label: 'Север', href: '/msk/north' }, { label: 'КПП-1', href: '/kpp-1' }, { label: 'Камера 3' }]} /> },
    { title: 'Короткий путь', node: <Breadcrumbs items={[{ label: 'Настройки', href: '/settings' }, { label: 'Пользователи и роли' }]} /> },
  ],
  Pagination: [
    { title: 'Пагинация ссылками', node: <Pagination page={6} pages={16} total={312} pageSize={20} href={(p) => `?page=${p}`} /> },
    { title: 'Пагинация с выбором «по 20»', node: <Pagination page={1} pages={16} total={312} pageSize={20} onChange={noop} onPageSizeChange={noop} /> },
  ],

  // 29 · Загрузка
  Spinner: [
    { title: 'Спиннер', node: <Spinner /> },
    { title: 'Загрузка блока', node: <Spinner block label="Загружаем события…" /> },
  ],
  Skeleton: [
    { title: 'Скелетон текста', node: <Skeleton lines={3} /> },
    { title: 'Скелетон карточки', node: <Skeleton variant="card" /> },
    { title: 'Скелетон таблицы', node: <Skeleton variant="table" rows={3} /> },
  ],

  // 30 · Выбор даты
  DatePicker: [
    { title: 'Выбор периода', node: <DatePicker label="Период" mode="range" today="2026-11-30" defaultValue={{ from: '2026-11-17', to: '2026-11-23' }} name="period" />, post: withToday },
    { title: 'Выбор даты', node: <DatePicker label="Дата проверки" today="2026-11-30" name="date" />, post: withToday },
    { title: 'Обязательная дата с ошибкой', node: <DatePicker label="Дата доставки" hint="Привезём с 9 до 18" error="Обязательное поле" today="2026-11-30" name="delivery" />, post: withToday },
  ],

  // 31 · Окно подтверждения
  Confirm: [{
    title: 'Подтверждение удаления (кнопка + окно)',
    node: (
      <>
        <Button variant="danger" icon="trash">Удалить объект</Button>
        <Confirm title="Удалить объект «КПП-1»?" defaultOpen requireText="КПП-1" confirmLabel="Удалить" onConfirm={noop}>
          Вместе с ним удалятся <b>4 камеры</b> и <b>1 280 событий</b>. Отменить это нельзя.
        </Confirm>
      </>
    ),
    post: (html) => confirmPost(html, 'delete-confirm', 'КПП-1'),
  }, {
    title: 'Подтверждение действия (кнопка + окно)',
    node: (
      <>
        <Button icon="refresh">Перезагрузить</Button>
        <Confirm title="Перезагрузить 3 устройства?" tone="warn" defaultOpen confirmLabel="Перезагрузить" onConfirm={noop}>Камеры будут недоступны около минуты.</Confirm>
      </>
    ),
    post: (html) => confirmPost(html, 'reboot-confirm'),
  }],

  // 32 · Код и секреты
  CodeBlock: [{ title: 'Блок кода', node: <CodeBlock title="config.yaml" code={'# подключение камер КПП-1\nserver: "rtsp://10.0.4.12:554"\nretention_days: 30\nrecord: "motion"'} /> }],
  Secret: [{ title: 'Секрет', node: <Secret label="API-ключ" value="demo-key-7Hc2-Qx9L-m4Rt-8Wv1" /> }],
  Command: [{ title: 'Команда', node: <Command command="npm install sloyka" /> }],

  // 33 · Список файлов
  FileList: [{ title: 'Список файлов', node: (
    <FileList summary={<><b>4 файла</b> · 186 МБ</>} action={<Button variant="ghost" size="sm">Очистить готовые</Button>}>
      <FileList.Item name="Акт приёмки КПП-1.pdf" size="2,4 МБ" status="done" onRemove={noop} />
      <FileList.Item name="Запись камеры 3.mp4" size="162 МБ" status="uploading" progress={52} note="осталось ~20 с" onCancel={noop} />
      <FileList.Item name="Список сотрудников.xlsx" status="error" error="Не загрузился: связь прервалась" onRetry={noop} onRemove={noop} />
      <FileList.Item name="план-этажа.jpg" size="1,1 МБ" onRemove={noop} />
    </FileList>
  ) }],
  'FileList.Item': [{ title: 'Файл загружается', node: <FileList><FileList.Item name="Запись камеры 3.mp4" size="162 МБ" status="uploading" progress={52} onCancel={noop} /></FileList> }],

  // 34 · Лента событий
  Timeline: [{ title: 'Лента событий', node: (
    <Timeline>
      <Timeline.Day>Сегодня</Timeline.Day>
      <Timeline.Event title="Камера 3 не отвечает" time="14:32" dateTime="2026-11-30T14:32" tone="crit">Нет видео 12 минут. Уведомление отправлено дежурному.</Timeline.Event>
      <Timeline.Event title={<><b>А. Смирнова</b> изменила расписание записи</>} time="11:05" icon="user">«Круглосуточно» → «По движению»</Timeline.Event>
      <Timeline.Day>Вчера, 29 ноября</Timeline.Day>
      <Timeline.Event title="Прошивка обновлена до 4.2.1" time="23:40" tone="ok">Все 4 камеры перезапущены без ошибок.</Timeline.Event>
      <Timeline.Event title="Диск заполнен на 85 %" time="09:12" tone="warn" icon="clock"><Tag>Хранилище</Tag>Старые записи будут удаляться раньше срока.</Timeline.Event>
    </Timeline>
  ) }],
  'Timeline.Day': [{ title: 'День', node: <Timeline><Timeline.Day>Сегодня</Timeline.Day></Timeline> }],
  'Timeline.Event': [{ title: 'Событие', node: <Timeline><Timeline.Event title="Камера 3 не отвечает" time="14:32" tone="crit">Нет видео 12 минут.</Timeline.Event></Timeline> }],
  // 35 · Шапка и подвал (меню шапки на телефоне — header.js)
  Header: [
    { title: 'Шапка сайта', node: withTheme(<Header brand={{ mark: 'П', name: 'Пульт' }} links={SITE_LINKS}><ThemeToggle /><Button size="sm" variant="primary" href="/try">Попробовать</Button></Header>) },
    { title: 'Без разделов', node: <Header brand={{ mark: 'П', name: 'Пульт' }}><Button size="sm" href="/login">Войти</Button></Header> },
  ],
  Footer: [
    { title: 'Подвал', node: <Footer text="© 2026 «Пульт» · версия 4.2.0" links={[{ label: 'Помощь', href: '/help' }, { label: 'Сообщить об ошибке', href: '/report' }]} /> },
    { title: 'Только текст', node: <Footer text="© 2026 «Пульт»" /> },
  ],
};
