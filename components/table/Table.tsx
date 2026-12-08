import type { KeyboardEvent, MouseEvent, ReactNode } from 'react';
import { defineMeta, cx, pick } from '../../src/core';
import { Icon } from '../icon/Icon';

const ALIGNS = ['left', 'right', 'center'] as const;
const WIDTHS = ['auto', 'min'] as const;
const DIRECTIONS = ['ascending', 'descending'] as const;

export interface TableColumn<Row> {
  key: string;
  title: string;
  align?: (typeof ALIGNS)[number];
  /** `min` — колонка по ширине содержимого (действия, иконки). */
  width?: (typeof WIDTHS)[number];
  /** Содержимое ячейки: текст или компонент (Status, Tag, Button). Без него показывается значение row[key]. */
  render?: (row: Row) => ReactNode;
  /** Ссылка «сортировать по этой колонке» (сервер отдаёт уже отсортированные строки). Работает без JS. */
  sortHref?: string;
}

export interface TableSort {
  /** key колонки, по которой отсортированы строки. */
  key: string;
  direction: (typeof DIRECTIONS)[number];
}

export interface TableProps<Row> {
  columns: ReadonlyArray<TableColumn<Row>>;
  rows: ReadonlyArray<Row>;
  /** Поле строки или функция, дающая уникальный ключ. */
  rowKey: (keyof Row & string) | ((row: Row) => string | number);
  /** Что показать, если строк нет. */
  empty?: ReactNode;
  /** На телефоне строки превращаются в карточки (подписи берутся из заголовков). */
  stack?: boolean;
  onRowClick?: (row: Row) => void;
  /** Текущая сортировка: колонка получает aria-sort и стрелку. */
  sort?: TableSort;
}

function colClass(c: TableColumn<unknown>): string | false {
  const a = pick('Table', 'align', c.align, ALIGNS, 'left');
  const w = pick('Table', 'width', c.width, WIDTHS, 'auto');
  const parts = cx(a === 'right' && 'sl-table__r', a === 'center' && 'sl-table__c', w === 'min' && 'sl-table__min');
  return parts || false;
}

function TableImpl<Row>({ columns, rows, rowKey, empty, stack = true, onRowClick, sort }: TableProps<Row>) {
  const dir = sort ? pick('Table', 'sort.direction', sort.direction, DIRECTIONS, undefined as never) : undefined;
  const sortedBy = (c: TableColumn<Row>) => (dir && sort!.key === c.key ? dir : undefined);
  const label = (c: TableColumn<Row>): ReactNode => {
    const d = sortedBy(c);
    return <>{c.title}{d && <Icon name={d === 'ascending' ? 'arrow-up' : 'arrow-down'} />}</>;
  };
  const head = (c: TableColumn<Row>): ReactNode =>
    c.sortHref ? <a className="sl-table__sort" href={c.sortHref}>{label(c)}</a> : c.title;
  const sortable = columns.filter((c) => c.sortHref);
  const keyOf = (row: Row): string | number =>
    typeof rowKey === 'function' ? rowKey(row) : String((row as Record<string, unknown>)[rowKey]);
  const cell = (row: Row, c: TableColumn<Row>): ReactNode =>
    c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '');
  const onClickRow = (row: Row) => (e: MouseEvent<HTMLTableRowElement>) => {
    const hit = (e.target as Element).closest('button, a, input, select, textarea, [role="button"]');
    if (hit && hit !== e.currentTarget && e.currentTarget.contains(hit)) return;
    onRowClick?.(row);
  };
  const onKey = (row: Row) => (e: KeyboardEvent<HTMLTableRowElement>) => {
    if (e.target !== e.currentTarget) return; // клавиши внутри ячейки (кнопка, ссылка) — не наши
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onRowClick?.(row);
    }
  };
  return (
    <div className="sl-table-wrap">
      {stack && sortable.length > 0 && (
        <nav className="sl-table__sortbar" aria-label="Сортировка">
          <span>Сортировка:</span>
          {sortable.map((c) => (
            <a key={c.key} href={c.sortHref} aria-current={sortedBy(c) ? 'true' : undefined}>{label(c)}</a>
          ))}
        </nav>
      )}
      <table className={cx('sl-table', stack && 'sl-table--stack')}>
        <thead>
          <tr>{columns.map((c) => <th key={c.key} className={colClass(c as TableColumn<unknown>) || undefined} aria-sort={sortedBy(c)}>{head(c)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="sl-empty"><Icon name="pulse" />{empty ?? 'Нет данных'}</div>
              </td>
            </tr>
          ) : rows.map((row) => (
            <tr key={keyOf(row)} className={onRowClick ? 'sl-table__row--click' : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? onClickRow(row) : undefined}
              onKeyDown={onRowClick ? onKey(row) : undefined}>
              {columns.map((c) => (
                <td key={c.key} data-label={stack ? c.title : undefined} className={colClass(c as TableColumn<unknown>) || undefined}>
                  {cell(row, c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Table = defineMeta(TableImpl, {
  n: '13', group: 'Таблица', name: 'Table', allowed: 'none',
  props: {
    columns: { type: 'TableColumn[]', required: true }, rows: { type: 'object[]', required: true },
    rowKey: { type: 'string | function', required: true }, empty: { type: 'ReactNode' },
    stack: { type: 'boolean', default: true }, onRowClick: { type: 'function' },
    sort: { type: "{ key: string; direction: 'ascending' | 'descending' }" },
  },
});
