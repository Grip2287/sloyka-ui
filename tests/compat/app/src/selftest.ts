// Самопроверка в браузере: те же пункты, что в требованиях к совместимости (Факел-12).
// Результат уходит POST-запросом на /__report — его принимает scripts/compat.js.
type Check = { name: string; ok: boolean; detail?: string; skipped?: boolean };

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function until(fn: () => unknown, ms = 4000): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await wait(50); }
  return !!fn();
}
const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(s));
const css = (el: Element, pseudo?: string) => getComputedStyle(el, pseudo);
const rect = (el: Element) => el.getBoundingClientRect();
const W = () => document.documentElement.clientWidth;
const px = (n: number) => `${Math.round(n)}px`;

function luminance(color: string): number {
  const m = color.match(/[\d.]+/g);
  if (!m) return -1;
  const [r, g, b] = m.slice(0, 3).map((x) => +x / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const byText = (sel: string, text: string) => $$(sel).find((b) => (b.textContent || '').trim() === text);

async function go(hash: string, ready: string) {
  location.hash = hash;
  return until(() => $(ready), 5000);
}

export async function selftest(run: string, extras: boolean) {
  const checks: Check[] = [];
  const add: Add = (name, ok, detail, skipped) => checks.push({ name, ok, detail: ok && !skipped ? undefined : detail, skipped });
  const theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  try {
    if (extras) await extrasChecks(add, theme);
    else await appChecks(add, theme);
  } catch (e) {
    add('Самопроверка завершилась', false, String(e && (e as Error).stack || e));
  }
  const errors = ((window as unknown as { __errors: string[] }).__errors || []).slice();
  add('Нет ошибок выполнения в консоли', errors.length === 0, errors.join('\n'));
  (window as unknown as { __reported: boolean }).__reported = true;
  const body = JSON.stringify({ run, ua: navigator.userAgent, width: W(), theme, page: extras ? 'extras' : 'app', checks, errors });
  await fetch('/__report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body }).catch(() => undefined);
}

/** skipped — браузер не дал проверить (например, безголовое окно без фокуса системы): не ошибка, но и не «прошло». */
type Add = (name: string, ok: boolean, detail?: string, skipped?: boolean) => void;

async function appChecks(add: Add, theme: 'light' | 'dark') {
  const ready = await until(() => $('.sl-shell__main .sl-card'), 8000);
  add('Приложение отрисовалось', ready, 'нет .sl-shell или карточек на главной');
  if (!ready) return;
  await wait(300);

  // 1. Тема
  const bg = css(document.body).backgroundColor;
  const shellBg = css($('.sl-shell')!).backgroundColor;
  const L = luminance(shellBg);
  add(`Цвета темы «${theme}»`, theme === 'dark' ? L >= 0 && L < 0.2 : L > 0.8, `фон каркаса ${shellBg}, фон body ${bg}`);

  // 2. Стили приложения важнее библиотеки (site.css — обычные правила без !important)
  const card = $('.sl-card')!;
  add('Стили приложения перекрывают скругление карточки', css(card).borderTopLeftRadius === '10px', `скругление ${css(card).borderTopLeftRadius}, ожидалось 10px`);

  // 3. Сетка каркаса и меню
  const shell = $('.sl-shell')!;
  const nav = $('.sl-shell__nav')!;
  const main = $('.sl-shell__main')!;
  add('Каркас — сетка', css(shell).display === 'grid', `display: ${css(shell).display}`);
  // Раскладку выбирает тот же медиазапрос, что в shell.css (ширина окна вместе с полосой прокрутки)
  if (!matchMedia('(max-width: 767px)').matches) {
    const n = rect(nav), m = rect(main);
    add('Меню рядом с содержимым и не закрывает его', n.width > 40 && n.right <= m.left + 1, `меню ${px(n.left)}–${px(n.right)}, содержимое с ${px(m.left)}`);
  } else {
    await mobileMenu(add, nav, main);
  }
  // Сетка графиков на главной: две колонки на широком экране, одна на узком — и без вылезания
  const grid = $$('.sl-grid').find((g) => g.querySelector('.sl-bars, .sl-donut-wrap, .sl-plot'));
  if (grid) {
    const kids = Array.from(grid.children).map(rect);
    const g = rect(grid);
    const inside = kids.every((k) => k.left >= g.left - 1 && k.right <= g.right + 1);
    add('Сетка графиков не вылезает за свой блок', inside && css(grid).display === 'grid', `блок ${px(g.left)}–${px(g.right)}, дети ${kids.map((k) => `${px(k.left)}–${px(k.right)}`).join(', ')}`);
  } else add('Сетка графиков на главной', false, 'нет .sl-grid с графиком');
  // Подписи графиков видны
  const labels = $$('.sl-bars__col, .sl-plot__x, .sl-chart__legend-item, .sl-donut__total, .sl-donut__label');
  const out = labels.filter((l) => { const r = rect(l); return r.width > 0 && (r.left < -1 || r.right > W() + 1); });
  add('Подписи графиков в пределах экрана', labels.length > 0 && out.length === 0,
    labels.length ? `${out.length} подписей за краем: ${out.slice(0, 3).map((l) => `«${(l.textContent || '').trim().slice(0, 20)}» ${px(rect(l).left)}–${px(rect(l).right)}`).join('; ')}` : 'подписей не найдено');
  // Строка цифр (Stats): значение в одну строку, подписи не вылезают за свою ячейку
  const cells = Array.from(document.querySelectorAll<HTMLElement>('.sl-stat'));
  const bad = cells.filter((c) => {
    const r = c.getBoundingClientRect();
    const v = c.querySelector<HTMLElement>('.sl-stat__value');
    const lines = v ? Math.round(v.getBoundingClientRect().height / (parseFloat(getComputedStyle(v).lineHeight) || parseFloat(getComputedStyle(v).fontSize) * 1.4)) : 1;
    return c.scrollWidth > c.clientWidth + 1 || Array.from(c.children).some((k) => { const q = k.getBoundingClientRect(); return q.left < r.left - 1 || q.right > r.right + 1; }) || lines > 1;
  });
  add('Строка цифр помещается в ячейки', cells.length > 0 && bad.length === 0, bad.map((c) => c.textContent).join(' | ') || 'нет .sl-stat');
  add('Главная без горизонтальной прокрутки страницы', document.documentElement.scrollWidth <= W() + 1, `ширина страницы ${document.documentElement.scrollWidth} при окне ${W()}`);

  // 4. Широкая таблица прокручивается внутри своего блока
  if (await go('#/orders', '.sl-table-wrap')) {
    await wait(200);
    const wrap = $('.sl-table-wrap')!;
    const table = $('.sl-table', wrap)!;
    const wide = table.scrollWidth > wrap.clientWidth + 1;
    const scrolls = ['auto', 'scroll'].includes(css(wrap).overflowX);
    add('Широкая таблица прокручивается внутри блока', !wide || scrolls, `таблица ${table.scrollWidth}px в блоке ${wrap.clientWidth}px, overflow-x: ${css(wrap).overflowX}`);
    const primary = $('.sl-btn--primary');
    const want = theme === 'dark' ? 'rgb(96, 165, 250)' : 'rgb(37, 99, 235)';
    add('Стили приложения перекрывают цвет кнопки', !!primary && css(primary).backgroundColor === want,
      primary ? `фон главной кнопки ${css(primary).backgroundColor}, ожидался ${want}` : 'нет .sl-btn--primary');
    add('Список заказов без горизонтальной прокрутки страницы', document.documentElement.scrollWidth <= W() + 1, `ширина страницы ${document.documentElement.scrollWidth} при окне ${W()}`);
  } else add('Страница заказов открылась', false, 'нет таблицы');

  // 5. Форма: фокус, кнопки действий, диалог подтверждения
  if (await go('#/products/1', 'form .sl-input')) {
    await wait(200);
    const input = $<HTMLInputElement>('form .sl-input')!;
    const before = { b: css(input).borderTopColor, s: css(input).boxShadow };
    window.focus();
    input.focus();
    await wait(250);
    const after = { b: css(input).borderTopColor, s: css(input).boxShadow };
    if (!input.matches(':focus')) {
      add('Фокус поля заметен', true, 'не проверено: окно браузера без фокуса системы, :focus не срабатывает (так бывает только в безголовом запуске)', true);
    } else {
      add('Фокус поля заметен', after.b !== before.b || (after.s !== 'none' && after.s !== before.s),
        `рамка ${before.b} → ${after.b}, тень ${before.s} → ${after.s}`);
    }
    input.blur();

    const del = byText('form button, button', 'Удалить');
    const submit = $('form button[type="submit"]');
    const actions = [del, submit].filter(Boolean) as HTMLElement[];
    const hidden = actions.filter((b) => { b.scrollIntoView({ block: 'nearest' }); const r = rect(b); return r.width === 0 || r.left < -1 || r.right > W() + 1; });
    add('Кнопки действий формы доступны', actions.length === 2 && hidden.length === 0, `найдено ${actions.length} из 2, за краем: ${hidden.map((b) => b.textContent).join(', ')}`);

    if (del) {
      del.focus();
      if (del.matches(':focus-visible')) {
        const st = css(del);
        add('Фокус с клавиатуры заметен на кнопке', st.outlineStyle !== 'none' || st.boxShadow !== 'none', `outline ${st.outlineStyle}, тень ${st.boxShadow}`);
      }
      del.click();
      const opened = await until(() => $('dialog[open]'), 3000);
      const dlg = $('dialog[open]');
      if (opened && dlg) {
        await wait(300);
        const r = rect(dlg);
        add('Диалог открылся и виден целиком', r.width > 100 && r.left >= -1 && r.right <= W() + 1 && r.top >= -1 && r.bottom <= innerHeight + 1,
          `диалог ${px(r.left)},${px(r.top)}–${px(r.right)},${px(r.bottom)} при окне ${W()}×${innerHeight}`);
        const cancel = byText('dialog[open] button', 'Отменить');
        const btns = $$('dialog[open] button').filter((b) => rect(b).width > 0);
        const off = btns.filter((b) => { const br = rect(b); return br.left < -1 || br.right > W() + 1 || br.bottom > innerHeight + 1; });
        add('Кнопки диалога доступны', !!cancel && off.length === 0, `за краем: ${off.map((b) => b.textContent).join(', ') || 'нет кнопки «Отменить»'}`);
        cancel?.click();
        const closed = await until(() => !$('dialog[open]'), 3000);
        await wait(100);
        add('Диалог закрылся, фокус вернулся на кнопку', closed && document.activeElement === del,
          `закрыт: ${closed}, фокус на ${document.activeElement && (document.activeElement as HTMLElement).outerHTML.slice(0, 80)}`);
      } else add('Диалог открылся', false, 'после нажатия «Удалить» нет dialog[open]');
    } else add('Кнопка «Удалить» на форме', false, 'не найдена');
  } else add('Форма товара открылась', false, 'нет полей');
}

async function mobileMenu(add: Add, nav: HTMLElement, main: HTMLElement) {
  const toggle = $('.sl-shell__toggle')!;
  const closedR = rect(nav);
  add('Телефон: закрытое меню не закрывает содержимое', closedR.right <= 1, `меню ${px(closedR.left)}–${px(closedR.right)}, transform ${css(nav).transform}`);
  const m = rect(main);
  const hit = document.elementFromPoint(Math.max(8, m.left + 20), Math.min(innerHeight - 8, m.top + 40));
  add('Телефон: содержимое кликабельно', !!hit && !nav.contains(hit), `в точке содержимого — ${hit && hit.className}`);
  add('Телефон: кнопка меню видна', !!toggle && rect(toggle).width > 0, 'нет видимой .sl-shell__toggle');
  if (!toggle) return;
  toggle.click();
  const opened = await until(() => { const r = rect(nav); return r.left >= -1 && r.right > 100; }, 2000);
  add('Телефон: кнопка открывает меню', opened, `меню ${px(rect(nav).left)}–${px(rect(nav).right)}`);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  const closed = await until(() => rect(nav).right <= 1, 2000);
  add('Телефон: Escape закрывает меню', closed, `меню ${px(rect(nav).left)}–${px(rect(nav).right)}`);
  add('Телефон: фокус вернулся на кнопку меню', document.activeElement === toggle, `фокус на ${document.activeElement && document.activeElement.tagName}`);
}

async function extrasChecks(add: Add, theme: 'light' | 'dark') {
  const ready = await until(() => $('.sl-check input'), 8000);
  add('Страница с флажками отрисовалась', ready, 'нет .sl-check');
  if (!ready) return;
  await wait(200);
  const boxes = $$<HTMLInputElement>('.sl-check input[type="checkbox"]');
  const on = boxes.find((b) => b.checked)!;
  const off = boxes.find((b) => !b.checked)!;
  const tick = css(on, '::after');
  add('Галочка видна у отмеченного флажка', tick.content !== 'none' && tick.content !== 'normal' && tick.width === '9px' && tick.transform !== 'none' && tick.borderLeftStyle === 'solid',
    `content ${tick.content}, width ${tick.width}, transform ${tick.transform}, рамка ${tick.borderLeftStyle}`);
  const want = theme === 'dark' ? 'rgb(96, 165, 250)' : 'rgb(37, 99, 235)';
  add('Отмеченный флажок в цвете приложения', css(on).backgroundColor === want, `фон ${css(on).backgroundColor}, ожидался ${want}`);
  const offAfter = css(off, '::after').content;
  add('У пустого флажка нет галочки', offAfter === 'none' || offAfter === 'normal', `content ${offAfter}`);
  off.click();
  await wait(100);
  add('Флажок отмечается нажатием', off.checked && css(off, '::after').width === '9px', `checked ${off.checked}`);
  off.focus();
  if (off.matches(':focus-visible')) {
    const st = css(off);
    add('Фокус с клавиатуры заметен на флажке', st.outlineStyle !== 'none' || st.boxShadow !== 'none', `outline ${st.outlineStyle}, тень ${st.boxShadow}`);
  }
}
