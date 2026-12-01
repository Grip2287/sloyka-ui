// Компоненты 27–34: вкладки, крошки и страницы, загрузка, выбор даты, подтверждение, код, файлы, лента событий.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import {
  Tabs, Breadcrumbs, Pagination, Spinner, Skeleton, DatePicker, Confirm, CodeBlock, Secret, Command, FileList, Timeline, Text,
} from '../../../src/react';
import { formatRange, monthGrid, presetRange } from '../../../src/react/components/date-picker/dates';
import { pageList } from '../../../src/react/components/pagination/Pagination';

afterEach(cleanup);

const TABS = [
  { value: 'overview', label: 'Обзор', content: <Text>Сводка</Text> },
  { value: 'cams', label: 'Камеры', count: 4, content: <Text>Список камер</Text> },
  { value: 'events', label: 'События', count: 3, tone: 'crit' as const, content: <Text>Журнал</Text> },
];

describe('27 · Tabs', () => {
  it('выбранная вкладка и её панель, остальные панели скрыты', () => {
    const { container } = render(<Tabs aria-label="Разделы" items={TABS} defaultValue="cams" />);
    const tabs = container.querySelectorAll('[role="tab"]');
    expect(container.querySelector('[role="tablist"]')!.getAttribute('aria-label')).toBe('Разделы');
    expect([...tabs].map((t) => t.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
    const panels = container.querySelectorAll('[role="tabpanel"]');
    expect([...panels].map((p) => p.hasAttribute('hidden'))).toEqual([true, false, true]);
    expect(tabs[1]!.getAttribute('aria-controls')).toBe(panels[1]!.id);
    expect(container.querySelector('.sl-tabs__n--crit')!.textContent).toBe('3');
  });

  it('щелчок и стрелки переключают, onChange получает значение', () => {
    const onChange = vi.fn();
    const { container } = render(<Tabs aria-label="Разделы" items={TABS} onChange={onChange} />);
    const tabs = container.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    fireEvent.click(tabs[2]!);
    expect(onChange).toHaveBeenLastCalledWith('events');
    expect(tabs[2]!.getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(tabs[2]!, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('overview');
    expect(document.activeElement).toBe(tabs[0]);
    fireEvent.keyDown(tabs[0]!, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith('events');
  });
});

describe('28 · Breadcrumbs', () => {
  const items = [
    { label: 'Объекты', href: '/', icon: 'home' as const }, { label: 'Москва', href: '/msk' }, { label: 'Север', href: '/msk/n' },
    { label: 'КПП-1', href: '/kpp-1' }, { label: 'Камера 3' },
  ];
  it('ссылки, последний пункт — текущая страница, середина сворачивается', () => {
    const { container } = render(<Breadcrumbs items={items} />);
    expect(container.querySelector('nav')!.getAttribute('aria-label')).toBe('Вы здесь');
    expect([...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/', '/msk', '/msk/n', '/kpp-1']);
    expect(container.querySelector('[aria-current="page"]')!.textContent).toBe('Камера 3');
    expect(container.querySelectorAll('.sl-crumbs__mid')).toHaveLength(2);
    const more = container.querySelector<HTMLButtonElement>('.sl-crumbs__more button')!;
    expect(more.getAttribute('aria-label')).toBe('Показать весь путь: Москва, Север');
    fireEvent.click(more);
    expect(container.querySelector('.sl-crumbs')!.classList.contains('is-open')).toBe(true);
  });

  it('короткий путь не сворачивается', () => {
    const { container } = render(<Breadcrumbs items={[{ label: 'Настройки', href: '/s' }, { label: 'Роли' }]} />);
    expect(container.querySelector('.sl-crumbs__more')).toBeNull();
  });
});

describe('28 · Pagination', () => {
  it('pageList: края, соседи и пропуски', () => {
    expect(pageList(6, 16)).toEqual([1, 'gap', 5, 6, 7, 'gap', 16]);
    expect(pageList(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageList(2, 16)).toEqual([1, 2, 3, 4, 'gap', 16]);
    expect(pageList(3, 16)).toEqual([1, 2, 3, 4, 'gap', 16]);
  });

  it('строка «Показано», текущая страница и стрелки', () => {
    const onChange = vi.fn();
    const { container } = render(<Pagination page={6} pages={16} total={312} pageSize={20} onChange={onChange} />);
    expect(container.querySelector('.sl-pager__info')!.textContent).toBe('Показано 101–120 из 312');
    expect(container.querySelector('[aria-current="page"]')!.textContent).toBe('6');
    expect(container.querySelector('.sl-pager__compact')!.textContent).toBe('6 / 16');
    fireEvent.click(container.querySelector('[aria-label="Следующая страница"]')!);
    expect(onChange).toHaveBeenLastCalledWith(7);
  });

  it('со ссылками: href для каждой страницы, крайняя стрелка выключена', () => {
    const { container } = render(<Pagination page={1} pages={3} href={(p) => `?page=${p}`} />);
    expect([...container.querySelectorAll('a.sl-pager__btn')].map((a) => a.getAttribute('href'))).toEqual(['?page=2', '?page=3', '?page=2']);
    expect(container.querySelector('[aria-label="Предыдущая страница"]')!.hasAttribute('disabled')).toBe(true);
  });
});

describe('29 · Spinner и Skeleton', () => {
  it('спиннер с именем для скринридера; блок с подписью', () => {
    const { container } = render(<><Spinner /><Spinner size="lg" block label="Загружаем события…" /></>);
    const [inline, block] = [...container.children];
    expect(inline!.className).toBe('sl-spinner');
    expect(inline!.getAttribute('aria-label')).toBe('Загрузка');
    expect(block!.className).toBe('sl-loading');
    expect(block!.getAttribute('role')).toBe('status');
    expect(block!.textContent).toBe('Загружаем события…');
  });

  it('скелетон: варианты и занятость', () => {
    const { container } = render(<><Skeleton lines={3} /><Skeleton variant="table" rows={4} /><Skeleton variant="card" /></>);
    const [text, table, card] = [...container.children];
    expect(text!.getAttribute('aria-busy')).toBe('true');
    expect(text!.querySelectorAll('.sl-skel')).toHaveLength(3);
    expect(table!.querySelectorAll('.sl-skeleton__row')).toHaveLength(4);
    expect(card!.classList.contains('sl-card')).toBe(true);
  });
});

describe('30 · DatePicker', () => {
  it('monthGrid: ноябрь 2026 с понедельника, хвосты соседних месяцев', () => {
    const g = monthGrid(2026, 10);
    expect(g).toHaveLength(42);
    expect(g[0]).toEqual({ iso: '2026-10-26', day: 26, out: true });
    expect(g[6]).toEqual({ iso: '2026-11-01', day: 1, out: false });
    expect(g.filter((d) => !d.out)).toHaveLength(30);
  });

  it('formatRange и presetRange', () => {
    expect(formatRange('2026-11-17', '2026-11-23')).toBe('17 – 23 ноября 2026');
    expect(formatRange('2026-10-28', '2026-11-03')).toBe('28 октября – 3 ноября 2026');
    expect(formatRange('2025-12-30', '2026-01-02')).toBe('30 декабря 2025 – 2 января 2026');
    expect(formatRange('2026-11-17', '2026-11-17')).toBe('17 ноября 2026');
    expect(presetRange('week', '2026-11-30')).toEqual({ from: '2026-11-24', to: '2026-11-30' });
    expect(presetRange('prev-month', '2026-11-30')).toEqual({ from: '2026-10-01', to: '2026-10-31' });
  });

  it('период: выбор двух дней и «Применить»', () => {
    const onChange = vi.fn();
    const { container } = render(<DatePicker label="Период" mode="range" today="2026-11-30" defaultValue={{ from: '2026-11-17', to: '2026-11-23' }} onChange={onChange} />);
    const field = container.querySelector<HTMLButtonElement>('.sl-date__field')!;
    expect(field.textContent).toBe('17 – 23 ноября 2026');
    expect(container.querySelector('.sl-date__pop')!.hasAttribute('hidden')).toBe(true);
    fireEvent.click(field);
    expect(field.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(container.querySelector('[data-date="2026-11-03"]')!);
    fireEvent.click(container.querySelector('[data-date="2026-11-10"]')!);
    expect(container.querySelector('[data-date="2026-11-05"]')!.classList.contains('sl-date__d--in')).toBe(true);
    fireEvent.click(container.querySelector('.sl-date__apply')!);
    expect(onChange).toHaveBeenLastCalledWith({ from: '2026-11-03', to: '2026-11-10' });
    expect(container.querySelector('.sl-date__pop')!.hasAttribute('hidden')).toBe(true);
    expect(field.textContent).toBe('3 – 10 ноября 2026');
  });

  it('одна дата: щелчок выбирает и закрывает; листание месяцев', () => {
    const onChange = vi.fn();
    const { container } = render(<DatePicker label="Дата" today="2026-11-30" onChange={onChange} />);
    fireEvent.click(container.querySelector('.sl-date__field')!);
    expect(container.querySelector('.sl-date__presets')).toBeNull();
    fireEvent.click(container.querySelector('[aria-label="Следующий месяц"]')!);
    expect(container.querySelector('.sl-date__month')!.textContent).toBe('Декабрь 2026');
    fireEvent.click(container.querySelector('[data-date="2026-12-05"]')!);
    expect(onChange).toHaveBeenLastCalledWith('2026-12-05');
    expect(container.querySelector('.sl-date__field')!.textContent).toBe('5 декабря 2026');
  });

  it('error и hint — как у Field: текст под полем, aria-invalid и aria-describedby', () => {
    const { container, getByText } = render(<DatePicker label="Дата доставки" hint="Привезём с 9 до 18" error="Обязательное поле" today="2026-11-30" />);
    const field = container.querySelector('.sl-date__field')!;
    const hint = getByText('Привезём с 9 до 18');
    const error = getByText('Обязательное поле');
    expect(hint.className).toBe('sl-hint');
    expect(error.className).toBe('sl-error');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(field.getAttribute('aria-describedby')).toBe(`${hint.id} ${error.id}`);
    // текст ошибки сразу под полем, до календаря
    expect(field.nextElementSibling).toBe(hint);
    expect(hint.nextElementSibling).toBe(error);
  });

  it('без error — нет aria-invalid и текста ошибки', () => {
    const { container } = render(<DatePicker label="Дата" today="2026-11-30" />);
    const field = container.querySelector('.sl-date__field')!;
    expect(field.hasAttribute('aria-invalid')).toBe(false);
    expect(field.hasAttribute('aria-describedby')).toBe(false);
    expect(container.querySelector('.sl-error, .sl-hint')).toBeNull();
  });
});

describe('31 · Confirm', () => {
  it('ввод названия включает кнопку, подтверждение закрывает окно', () => {
    const onConfirm = vi.fn();
    render(<Confirm title="Удалить объект «КПП-1»?" defaultOpen requireText="КПП-1" confirmLabel="Удалить" onConfirm={onConfirm}>Отменить это нельзя.</Confirm>);
    const d = document.querySelector('dialog.sl-confirm')!;
    expect(d.getAttribute('role')).toBe('alertdialog');
    expect(d.getAttribute('aria-describedby')).toBe(d.querySelector('.sl-confirm__text')!.id);
    const ok = d.querySelector<HTMLButtonElement>('.sl-confirm__ok')!;
    expect(ok.classList.contains('sl-confirm__ok--crit')).toBe(true);
    expect(ok.disabled).toBe(true);
    fireEvent.change(d.querySelector('input')!, { target: { value: 'КПП-1' } });
    expect(ok.disabled).toBe(false);
    fireEvent.click(ok);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(d.querySelector('.sl-confirm__ok')).toBeNull();
  });

  it('предупреждение: жёлтая иконка, обычная главная кнопка', () => {
    render(<Confirm title="Перезагрузить?" tone="warn" defaultOpen confirmLabel="Перезагрузить" onConfirm={() => {}} />);
    expect(document.querySelector('.sl-confirm__icon--warn')).not.toBeNull();
    expect(document.querySelector('.sl-confirm__ok')!.className).toBe('sl-btn sl-btn--primary sl-confirm__ok');
  });
});

describe('32 · CodeBlock, Secret, Command', () => {
  it('код по строкам и копирование', async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: write }, configurable: true });
    const { container } = render(<CodeBlock title="config.yaml" code={'server: x\nrecord: motion'} />);
    expect(container.querySelectorAll('.sl-code__line')).toHaveLength(2);
    const btn = container.querySelector<HTMLButtonElement>('.sl-copy')!;
    await act(async () => { fireEvent.click(btn); });
    expect(write).toHaveBeenCalledWith('server: x\nrecord: motion');
    expect(btn.textContent).toBe('Скопировано');
  });

  it('секрет скрыт, «глаз» показывает', () => {
    const { container } = render(<Secret label="API-ключ" value="demo-key-123" />);
    const code = container.querySelector('.sl-secret__value')!;
    expect(code.textContent).not.toContain('demo-key');
    fireEvent.click(container.querySelector('[aria-label="Показать"]')!);
    expect(code.textContent).toBe('demo-key-123');
    expect(container.querySelector('[aria-label="Скрыть"]')).not.toBeNull();
  });

  it('команда', () => {
    const { container } = render(<Command command="npm install sloyka" />);
    expect(container.querySelector('.sl-cmd code')!.textContent).toBe('npm install sloyka');
  });
});

describe('33 · FileList', () => {
  it('состояния файлов, полоса загрузки и кнопки', () => {
    const onRetry = vi.fn();
    const { container } = render(
      <FileList summary="3 файла · 166 МБ">
        <FileList.Item name="Акт.pdf" size="2,4 МБ" status="done" onRemove={() => {}} />
        <FileList.Item name="Запись.mp4" size="162 МБ" status="uploading" progress={52} onCancel={() => {}} />
        <FileList.Item name="Список.xlsx" status="error" error="Связь прервалась" onRetry={onRetry} />
      </FileList>,
    );
    const rows = container.querySelectorAll('.sl-file');
    expect([...rows].map((r) => r.className)).toEqual(['sl-file sl-file--done', 'sl-file sl-file--uploading', 'sl-file sl-file--error']);
    expect([...container.querySelectorAll('.sl-file__ext')].map((e) => e.textContent)).toEqual(['PDF', 'MP4', 'XLSX']);
    const bar = rows[1]!.querySelector('[role="progressbar"]')!;
    expect(bar.getAttribute('aria-valuenow')).toBe('52');
    expect(rows[0]!.querySelector('[aria-label="Удалить Акт.pdf"]')).not.toBeNull();
    fireEvent.click(rows[2]!.querySelector('button')!);
    expect(onRetry).toHaveBeenCalled();
  });
});

describe('34 · Timeline', () => {
  it('дни и события с тоном и иконкой по умолчанию', () => {
    const { container } = render(
      <Timeline>
        <Timeline.Day>Сегодня</Timeline.Day>
        <Timeline.Event title="Камера 3 не отвечает" time="14:32" tone="crit">Нет видео 12 минут.</Timeline.Event>
        <Timeline.Event title="Изменено расписание" time="11:05" icon="user" />
      </Timeline>,
    );
    expect(container.firstElementChild!.tagName).toBe('OL');
    const ev = container.querySelectorAll('.sl-timeline__event');
    expect(ev[0]!.className).toBe('sl-timeline__event sl-timeline__event--crit');
    expect(ev[0]!.querySelector('time')!.textContent).toBe('14:32');
    expect(ev[0]!.querySelector('.sl-timeline__text')!.textContent).toBe('Нет видео 12 минут.');
    expect(ev[1]!.querySelector('.sl-timeline__text')).toBeNull();
  });
});
