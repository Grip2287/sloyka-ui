// Нативные компоненты: разметка из React-примеров на каждый компонент и скрипты поведения.
// native/ собирается в global-setup (npm run build → scripts/gen-native.js).
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticToast } from '../../.storybook/static';
import { NATIVE_STYLE_ALLOWED } from '../../src/check/rules.js';
import { scriptFiles } from '../../scripts/gen-native.js';

/** Те же исключения, что у правила native-no-inline-style в sloyka-check. */
const dropAllowedStyles = (h) => h.replace(/ (style="[^"]*")/g, (m, st) => (NATIVE_STYLE_ALLOWED.test(st) ? '' : m));
const manifest = JSON.parse(readFileSync('components.json', 'utf8'));
const native = JSON.parse(readFileSync('native/components.json', 'utf8'));
const html = (file) => readFileSync(`native/${file}`, 'utf8');
/** Один вариант из файла компонента: разметка после комментария `<!-- title -->`. */
const sample = (file, title) => html(file).split(`<!-- ${title} -->\n`)[1].split('\n<!--')[0];
const run = (file) => { new Function(readFileSync(`native/${file}`, 'utf8'))(); };
const mount = (markup) => { document.body.innerHTML = markup; };
const key = (el, k, opts = {}) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...opts }));

describe('нативная разметка', () => {
  it('у каждого компонента есть нативный вариант', () => {
    expect(native.components.map((c) => c.name).sort()).toEqual(Object.keys(manifest.components).sort());
    for (const c of native.components) {
      expect(c.samples.length, c.name).toBeGreaterThan(0);
      expect(existsSync(`native/${c.file}`), c.file).toBe(true);
    }
  });

  it('у каждого скрипта есть файл, у каждого файла — компонент', () => {
    const declared = new Set(native.components.map((c) => c.script).filter(Boolean));
    for (const f of declared) expect(existsSync(`native/${f}`), f).toBe(true);
    for (const f of Object.keys(scriptFiles())) expect(declared.has(f), f).toBe(true);
  });

  it('в разметке только классы из styles.css, без style и id из useId', () => {
    const css = readFileSync('dist/styles.css', 'utf8');
    for (const c of native.components) for (const s of c.samples) {
      // style ставят только сами компоненты, и только данные: шкала Metric, цвет цифры Stats, координаты графиков
      expect(dropAllowedStyles(s.html), `${c.name}: style`).not.toMatch(/\sstyle="/);
      expect(s.html, `${c.name}: useId`).not.toMatch(/="[^"]*(«|»|_R_)/);
      for (const cls of s.html.matchAll(/class="([^"]+)"/g)) for (const name of cls[1].split(/\s+/)) {
        if (name === 'is-open') continue;
        expect(css.includes(`.${name}`), `${c.name}: .${name} нет в styles.css`).toBe(true);
      }
    }
  });

  it('в скриптах нет меток иконок — они заменены разметкой Icon', () => {
    for (const f of readdirSync('native').filter((f) => f.endsWith('.js'))) expect(html(f), f).not.toMatch(/__SL_ICON_/);
  });

  it('справочник для агентов перечисляет все компоненты', () => {
    const md = readFileSync('agents/native-components.md', 'utf8');
    for (const name of Object.keys(manifest.components)) expect(md, name).toContain(`### ${name}\n`);
  });
});

describe('скрипты поведения', () => {
  beforeAll(() => { for (const f of ['modal.js', 'menu.js', 'theme.js', 'toast.js', 'group.js', 'segmented.js', 'compose.js', 'shell.js', 'window.js', 'tooltip.js']) run(f); });
  beforeEach(() => { document.body.innerHTML = ''; delete document.documentElement.dataset.theme; localStorage.clear(); });

  it('modal.js: кнопка открывает окно, «Отменить» и Esc закрывают, фокус возвращается', () => {
    mount(sample('modal.html', 'Модальное окно (кнопка + окно)'));
    const opener = document.querySelector('[data-sl-open]');
    const d = document.getElementById('user-modal');
    opener.focus();
    opener.click();
    expect(d.open).toBe(true);
    expect(document.activeElement).toBe(d.querySelector('.sl-modal__body input'));
    d.querySelector('[data-sl-close]').click();
    expect(d.open).toBe(false);
    expect(document.activeElement).toBe(opener);
    window.slModal.open('user-modal');
    expect(d.open).toBe(true);
    d.querySelector('.sl-modal__head .sl-btn').click();
    expect(d.open).toBe(false);
  });

  it('modal.js: в браузере без <dialog> (Safari до 15.4) окно открывается поверх страницы и закрывается', () => {
    mount(sample('modal.html', 'Модальное окно (кнопка + окно)'));
    const d = document.getElementById('user-modal');
    // старый браузер: у <dialog> нет showModal, close и свойства open
    for (const k of ['showModal', 'close', 'open']) Object.defineProperty(d, k, { value: undefined, configurable: true });
    document.querySelector('[data-sl-open]').click();
    expect(d.hasAttribute('open')).toBe(true);
    expect(d.hasAttribute('data-fallback')).toBe(true);
    key(d.querySelector('.sl-modal__body input'), 'Escape');
    expect(d.hasAttribute('open')).toBe(false);
    expect(d.hasAttribute('data-fallback')).toBe(false);
  });

  it('menu.js: кнопка открывает меню, Esc и щелчок снаружи закрывают', () => {
    mount(`<p id="out">снаружи</p>${sample('menu.html', 'Меню с кнопкой')}`);
    const btn = document.querySelector('.sl-menu__trigger');
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    expect(panel.hidden).toBe(true);
    btn.click();
    expect(panel.hidden).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    key(document.body, 'Escape');
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(btn);
    btn.click();
    document.getElementById('out').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(panel.hidden).toBe(true);
    btn.click();
    panel.querySelector('.sl-menu__item').click();
    expect(panel.hidden).toBe(true);
  });

  it('theme.js: переключает тему, запоминает и меняет иконку', () => {
    mount(sample('theme-toggle.html', 'Переключатель темы'));
    const b = document.querySelector('[data-sl-theme-toggle]');
    b.click();
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('sl-theme')).toBe('dark');
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(b.innerHTML).toContain('circle');
    b.click();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('theme.js: не трогает щелчок, который уже обработал React (ThemeToggle в React-приложении)', () => {
    mount(sample('theme-toggle.html', 'Переключатель темы'));
    const b = document.querySelector('[data-sl-theme-toggle]');
    const before = b.innerHTML;
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    ev.preventDefault();
    b.dispatchEvent(ev);
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem('sl-theme')).toBeNull();
    expect(b.innerHTML).toBe(before);
  });

  it('theme-head.js: ставит сохранённую тему до отрисовки', () => {
    localStorage.setItem('sl-theme', 'dark');
    run('theme-head.js');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('toast.js: разметка уведомления совпадает с React', () => {
    for (const kind of ['ok', 'warn', 'crit', 'info']) {
      document.body.innerHTML = '';
      window.slToast[kind]('Данные сохранены', { title: 'Готово' });
      const el = document.querySelector('.sl-toast');
      const react = renderToStaticMarkup(createElement(StaticToast, { kind, title: 'Готово', text: 'Данные сохранены' }));
      const tpl = document.createElement('template');
      tpl.innerHTML = react;
      expect(el.outerHTML, kind).toBe(tpl.content.firstElementChild.outerHTML);
    }
    document.body.innerHTML = '';
    const h = window.slToast.crit('Авария');
    expect(document.querySelectorAll('.sl-toast')).toHaveLength(1);
    h.close();
    expect(document.querySelectorAll('.sl-toast')).toHaveLength(0);
  });

  it('group.js: сворачивает и разворачивает группу', () => {
    mount(sample('list.html', 'Список с группой'));
    const g = document.querySelector('.sl-group');
    const head = g.querySelector('.sl-group__head');
    head.click();
    expect(g.hasAttribute('data-collapsed')).toBe(true);
    expect(head.getAttribute('aria-expanded')).toBe('false');
    expect(head.querySelector('.sl-count').classList.contains('sl-count--solid')).toBe(false);
    head.click();
    expect(g.hasAttribute('data-collapsed')).toBe(false);
  });

  it('segmented.js: выбор щелчком и стрелкой, событие change', () => {
    mount(sample('segmented.html', 'Сегменты'));
    const group = document.querySelector('.sl-segmented');
    const [a, b, c] = group.querySelectorAll('button');
    const seen = [];
    group.addEventListener('change', (e) => seen.push(e.detail.value));
    b.click();
    expect(b.getAttribute('aria-pressed')).toBe('true');
    expect(a.getAttribute('aria-pressed')).toBe('false');
    key(b, 'ArrowRight');
    expect(c.getAttribute('aria-pressed')).toBe('true');
    expect(seen).toEqual(['week', 'month']);
  });

  it('compose.js: Enter отправляет текст и очищает поле, пустое не отправляется', () => {
    mount(sample('compose.html', 'Строка сообщения'));
    const box = document.querySelector('.sl-compose');
    const input = box.querySelector('.sl-input');
    const sent = [];
    box.addEventListener('sl-send', (e) => sent.push(e.detail.value));
    key(input, 'Enter');
    input.value = 'Привет';
    key(input, 'Enter');
    input.value = 'Ещё';
    box.querySelector('.sl-btn').click();
    expect(sent).toEqual(['Привет', 'Ещё']);
    expect(input.value).toBe('');
  });

  it('shell.js: кнопка открывает меню, Esc закрывает и возвращает фокус', () => {
    mount(sample('shell.html', 'Каркас админки'));
    const shell = document.querySelector('.sl-shell');
    const toggle = shell.querySelector('.sl-shell__toggle');
    toggle.click();
    expect(shell.hasAttribute('data-nav-open')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    key(document.body, 'Escape');
    expect(shell.hasAttribute('data-nav-open')).toBe(false);
    expect(document.activeElement).toBe(toggle);
    toggle.click();
    shell.querySelector('.sl-shell__backdrop').click();
    expect(shell.hasAttribute('data-nav-open')).toBe(false);
  });

  it('window.js: «Закрыть» прячет окно', () => {
    mount(sample('window.html', 'Плавающее окно'));
    const w = document.querySelector('.sl-window');
    let closed = false;
    w.addEventListener('sl-close', () => { closed = true; });
    w.querySelector('.sl-window__head .sl-btn').click();
    expect(w.hidden).toBe(true);
    expect(closed).toBe(true);
  });

  it('tooltip.js: фокус показывает подсказку, Esc скрывает', () => {
    mount(sample('tooltip.html', 'Подсказка'));
    const host = document.querySelector('.sl-tooltip-host');
    const tip = host.querySelector('.sl-tooltip');
    expect(tip.hidden).toBe(true);
    host.querySelector('button').focus();
    expect(tip.hidden).toBe(false);
    expect(host.getAttribute('aria-describedby')).toBe(tip.id);
    key(document.body, 'Escape');
    expect(tip.hidden).toBe(true);
  });
});

describe('скрипты поведения: компоненты 27–34', () => {
  beforeAll(() => { for (const f of ['modal.js', 'tabs.js', 'breadcrumbs.js', 'date-picker.js', 'confirm.js', 'code.js']) run(f); });
  beforeEach(() => { document.body.innerHTML = ''; });

  it('tabs.js: щелчок и стрелки переключают вкладку и панель', () => {
    mount(sample('tabs.html', 'Вкладки'));
    const box = document.querySelector('.sl-tabs-box');
    const tabs = [...box.querySelectorAll('.sl-tabs__tab')];
    const panels = [...box.querySelectorAll('.sl-tabs__panel')];
    let value = null;
    box.addEventListener('change', (e) => { value = e.detail.value; });
    tabs[2].click();
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(panels.map((p) => p.hidden)).toEqual([true, true, false, true]);
    expect(value).toBe('events');
    key(tabs[2], 'ArrowRight');
    expect(document.activeElement).toBe(tabs[3]);
    expect(value).toBe('access');
    key(tabs[3], 'Home');
    expect(panels[0].hidden).toBe(false);
  });

  it('breadcrumbs.js: «…» раскрывает путь', () => {
    mount(sample('breadcrumbs.html', 'Хлебные крошки'));
    document.querySelector('.sl-crumbs__more button').click();
    expect(document.querySelector('.sl-crumbs').classList.contains('is-open')).toBe(true);
  });

  it('date-picker.js: период двумя щелчками и «Применить», Esc закрывает', () => {
    mount(sample('date-picker.html', 'Выбор периода'));
    const el = document.querySelector('.sl-date');
    const pop = el.querySelector('.sl-date__pop');
    let value = null;
    el.addEventListener('change', (e) => { value = e.detail.value; });
    el.querySelector('.sl-date__field').click();
    expect(pop.hidden).toBe(false);
    expect(el.querySelector('.sl-date__month').textContent).toBe('Ноябрь 2026');
    el.querySelector('[data-date="2026-11-03"]').click();
    el.querySelector('[data-date="2026-11-10"]').click();
    expect(el.querySelector('[data-date="2026-11-05"]').classList.contains('sl-date__d--in')).toBe(true);
    el.querySelector('.sl-date__apply').click();
    expect(value).toEqual({ from: '2026-11-03', to: '2026-11-10' });
    expect(pop.hidden).toBe(true);
    expect(el.querySelector('.sl-date__value').textContent).toBe('3 – 10 ноября 2026');
    expect([...el.querySelectorAll('input[type="hidden"]')].map((i) => i.value)).toEqual(['2026-11-03', '2026-11-10']);
    el.querySelector('.sl-date__field').click();
    el.querySelector('[data-preset="prev-month"]').click();
    expect(el.querySelector('.sl-date__month').textContent).toBe('Октябрь 2026');
    key(el.querySelector('[data-date="2026-10-31"]'), 'Escape');
    expect(pop.hidden).toBe(true);
    expect(value).toEqual({ from: '2026-11-03', to: '2026-11-10' });
  });

  it('date-picker.js: одна дата, листание и стрелки', () => {
    mount(sample('date-picker.html', 'Выбор даты'));
    const el = document.querySelector('.sl-date');
    el.querySelector('.sl-date__field').click();
    el.querySelector('[aria-label="Следующий месяц"]').click();
    expect(el.querySelector('.sl-date__month').textContent).toBe('Декабрь 2026');
    key(el.querySelector('[data-date="2026-12-31"]'), 'ArrowRight');
    expect(el.querySelector('.sl-date__month').textContent).toBe('Январь 2027');
    expect(document.activeElement.getAttribute('data-date')).toBe('2027-01-01');
    document.activeElement.click();
    expect(el.querySelector('.sl-date__value').textContent).toBe('1 января 2027');
    expect(el.querySelector('input[name="date"]').value).toBe('2027-01-01');
  });

  it('confirm.js: ввод названия включает кнопку, подтверждение закрывает окно', () => {
    mount(sample('confirm.html', 'Подтверждение удаления (кнопка + окно)'));
    const d = document.getElementById('delete-confirm');
    document.querySelector('[data-sl-open="delete-confirm"]').click();
    expect(d.open).toBe(true);
    const ok = d.querySelector('.sl-confirm__ok');
    const input = d.querySelector('[data-sl-require]');
    expect(ok.disabled).toBe(true);
    input.value = 'КПП-1';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(ok.disabled).toBe(false);
    let confirmed = false;
    d.addEventListener('sl-confirm', () => { confirmed = true; });
    ok.click();
    expect(confirmed).toBe(true);
    expect(d.open).toBe(false);
    window.slModal.open('delete-confirm');
    expect(input.value).toBe('');
    expect(ok.disabled).toBe(true);
  });

  it('code.js: копирование и показ секрета', async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: write }, configurable: true });
    mount(sample('code-block.html', 'Блок кода') + sample('secret.html', 'Секрет'));
    const copy = document.querySelector('.sl-code [data-sl-copy]');
    copy.click();
    await Promise.resolve();
    await Promise.resolve();
    expect(write).toHaveBeenLastCalledWith('# подключение камер КПП-1\nserver: "rtsp://10.0.4.12:554"\nretention_days: 30\nrecord: "motion"');
    expect(copy.textContent).toBe('Скопировано');
    const value = document.querySelector('.sl-secret__value');
    expect(value.textContent).not.toContain('demo-key');
    document.querySelector('[data-sl-reveal]').click();
    expect(value.textContent).toBe('demo-key-7Hc2-Qx9L-m4Rt-8Wv1');
    expect(document.querySelector('[data-sl-reveal]').getAttribute('aria-label')).toBe('Скрыть');
    document.querySelector('.sl-secret [data-sl-copy]').click();
    await Promise.resolve();
    expect(write).toHaveBeenLastCalledWith('demo-key-7Hc2-Qx9L-m4Rt-8Wv1');
  });
});

describe('скрипты поведения: шапка', () => {
  beforeAll(() => run('header.js'));
  beforeEach(() => { document.body.innerHTML = ''; });

  it('header.js: кнопка открывает меню, Esc и переход по разделу закрывают', () => {
    mount(sample('header.html', 'Шапка сайта'));
    const h = document.querySelector('.sl-header');
    const b = h.querySelector('.sl-header__toggle');
    b.click();
    expect(h.hasAttribute('data-open')).toBe(true);
    expect(b.getAttribute('aria-expanded')).toBe('true');
    key(document.body, 'Escape');
    expect(h.hasAttribute('data-open')).toBe(false);
    expect(document.activeElement).toBe(b);
    b.click();
    h.querySelector('.sl-header__nav a').click();
    expect(h.hasAttribute('data-open')).toBe(false);
    expect(b.getAttribute('aria-expanded')).toBe('false');
  });
});

describe('скрипты поведения: поле файла', () => {
  beforeAll(() => run('file-input.js'));
  beforeEach(() => { document.body.innerHTML = ''; });
  const drop = (el, type, files = []) => {
    const e = new Event(type, { bubbles: true, cancelable: true });
    e.dataTransfer = { files, types: ['Files'], dropEffect: 'none' };
    el.dispatchEvent(e);
    return e;
  };
  /** jsdom не даёт записать в input.files не-FileList: следим за записью сами. */
  const spyFiles = (input) => {
    let cur = [];
    const set = vi.fn((v) => { cur = v; });
    Object.defineProperty(input, 'files', { configurable: true, get: () => cur, set });
    return set;
  };

  it('file-input.js: зона сброса, статус, событие sl-file-drop', () => {
    mount(sample('file-input.html', 'Файл'));
    const zone = document.querySelector('.sl-field');
    const set = spyFiles(zone.querySelector('input'));
    const events = [];
    zone.addEventListener('sl-file-drop', (e) => events.push(e.detail));
    expect(drop(zone, 'dragenter', [new File(['x'], 'a.pdf')]).defaultPrevented).toBe(true);
    expect(zone.classList.contains('sl-field--drop')).toBe(true);
    const f = new File(['x'], 'a.pdf');
    drop(zone, 'drop', [f]);
    expect(zone.classList.contains('sl-field--drop')).toBe(false);
    expect(set).toHaveBeenCalledWith([f]);
    expect(zone.querySelector('.sl-file-status').textContent).toBe('a.pdf');
    expect(events).toEqual([{ files: [f], accepted: true }]);
  });

  it('file-input.js: два файла в одиночное поле — ошибка, выбор прежний; отключённое поле не принимает', () => {
    mount(sample('file-input.html', 'Файл'));
    const zone = document.querySelector('.sl-field');
    const input = zone.querySelector('input');
    const set = spyFiles(input);
    drop(zone, 'drop', [new File(['x'], 'a.pdf'), new File(['x'], 'b.pdf')]);
    expect(set).not.toHaveBeenCalled();
    const status = zone.querySelector('.sl-file-status');
    expect(status.getAttribute('role')).toBe('status');
    expect(status.textContent).toBe('Можно выбрать только один файл');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    mount(sample('fieldset.html', 'Отключённая группа'));
    const z2 = document.querySelector('.sl-fieldset .sl-field:has(input[type="file"])');
    const set2 = spyFiles(z2.querySelector('input'));
    drop(z2, 'dragenter', [new File(['x'], 'a.pdf')]);
    expect(z2.classList.contains('sl-field--drop')).toBe(false);
    drop(z2, 'drop', [new File(['x'], 'a.pdf')]);
    expect(set2).not.toHaveBeenCalled();
  });
});
