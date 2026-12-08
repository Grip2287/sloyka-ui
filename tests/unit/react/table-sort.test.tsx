import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Table } from '../../../index';
import { resetWarnings } from '../../../src/core';

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => { resetWarnings(); warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { cleanup(); warn.mockRestore(); });

type R = { id: number; name: string; sum: number };
const rows: R[] = [{ id: 1, name: 'Альфа', sum: 10 }, { id: 2, name: 'Бета', sum: 5 }];
const columns = [
  { key: 'name', title: 'Название', sortHref: '?sort=name' },
  { key: 'sum', title: 'Сумма', align: 'right' as const, sortHref: '?sort=-sum' },
  { key: 'id', title: 'Номер' },
];

describe('Table — сортировка колонок ссылками', () => {
  it('заголовок с sortHref — ссылка; без него — текст', () => {
    const { container } = render(<Table rowKey="id" columns={columns} rows={rows} />);
    const ths = container.querySelectorAll('thead th');
    expect(ths[0].querySelector('a')!.getAttribute('href')).toBe('?sort=name');
    expect(ths[0].querySelector('a')!.textContent).toContain('Название');
    expect(ths[2].querySelector('a')).toBeNull();
  });
  it('aria-sort только у текущей колонки', () => {
    const { container } = render(<Table rowKey="id" columns={columns} rows={rows} sort={{ key: 'sum', direction: 'descending' }} />);
    const ths = container.querySelectorAll('thead th');
    expect(ths[1].getAttribute('aria-sort')).toBe('descending');
    expect(ths[0].hasAttribute('aria-sort')).toBe(false);
    expect(ths[2].hasAttribute('aria-sort')).toBe(false);
  });
  it('неизвестное направление — предупреждение, aria-sort нет', () => {
    const { container } = render(<Table rowKey="id" columns={columns} rows={rows} sort={{ key: 'sum', direction: 'up' as never }} />);
    expect(container.querySelectorAll('thead th')[1].hasAttribute('aria-sort')).toBe(false);
    expect(warn).toHaveBeenCalled();
  });
  it('на телефоне — подпись с теми же ссылками сортировки', () => {
    const { container } = render(<Table rowKey="id" columns={columns} rows={rows} sort={{ key: 'name', direction: 'ascending' }} />);
    const bar = container.querySelector('.sl-table__sortbar')!;
    expect(bar).not.toBeNull();
    const links = [...bar.querySelectorAll('a')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['?sort=name', '?sort=-sum']);
    expect(links[0].getAttribute('aria-current')).toBe('true');
  });
  it('без sortHref подписи сортировки нет', () => {
    const { container } = render(<Table rowKey="id" columns={[{ key: 'name', title: 'Название' }]} rows={rows} />);
    expect(container.querySelector('.sl-table__sortbar')).toBeNull();
  });
  it('работает без JS: ссылки в HTML сервера', () => {
    const html = renderToStaticMarkup(<Table rowKey="id" columns={columns} rows={rows} sort={{ key: 'name', direction: 'ascending' }} />);
    expect(html).toContain('aria-sort="ascending"');
    expect(html).toContain('href="?sort=-sum"');
  });
});
