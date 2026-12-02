'use client';
import { Fragment, type ReactNode } from 'react';
import { defineMeta, renderLink, type LinkLike } from '../../src/core';
import { Icon } from '../icon/Icon';

/** Номера для показа: первая, последняя, текущая с соседями; разрывы — 'gap'. До 7 страниц — все. */
export function pageList(page: number, pages: number): Array<number | 'gap'> {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages, page - 1, page, page + 1]);
  // У края показываем на одну страницу больше, чтобы не было «1 … 3».
  if (page <= 3) set.add(2).add(3).add(4);
  if (page >= pages - 2) set.add(pages - 1).add(pages - 2).add(pages - 3);
  const nums = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: Array<number | 'gap'> = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1]! > 1) out.push('gap');
    out.push(n);
  });
  return out;
}

const num = (n: number) => n.toLocaleString('ru-RU');

export interface PaginationProps {
  /** Текущая страница, с 1. */
  page: number;
  /** Всего страниц. */
  pages: number;
  /** Всего записей — для строки «Показано 101–120 из 312». */
  total?: number;
  /** Записей на странице. */
  pageSize?: number;
  /** Варианты «по 10 / 20 / 50» — выбор появляется, если задан onPageSizeChange. */
  pageSizes?: number[];
  onPageSizeChange?: (size: number) => void;
  /** Переход кнопками (состояние у вас). */
  onChange?: (page: number) => void;
  /** Или ссылками: адрес страницы. */
  href?: (page: number) => string;
  linkAs?: LinkLike;
}

export const Pagination = defineMeta(function Pagination(p: PaginationProps) {
  const pages = Math.max(1, Math.floor(p.pages));
  const page = Math.min(Math.max(1, Math.floor(p.page)), pages);
  const go = (n: number, children: ReactNode, aria?: Record<`aria-${string}`, string>, arrow = false) => {
    const cls = arrow ? 'sl-pager__btn sl-pager__arrow' : 'sl-pager__btn';
    if (n < 1 || n > pages) return <button type="button" className={cls} disabled {...aria}>{children}</button>;
    if (p.href) return renderLink({ href: p.href(n), linkAs: p.linkAs, className: cls, children, aria });
    return <button type="button" className={cls} onClick={() => p.onChange?.(n)} {...aria}>{children}</button>;
  };
  const sizes = p.pageSizes ?? [10, 20, 50];
  const from = p.total !== undefined && p.pageSize ? Math.min((page - 1) * p.pageSize + 1, p.total) : undefined;
  const to = from !== undefined ? Math.min(page * p.pageSize!, p.total!) : undefined;
  return (
    <nav className="sl-pager" aria-label="Страницы">
      {from !== undefined && <div className="sl-pager__info">Показано <b>{num(from)}–{num(to!)}</b> из <b>{num(p.total!)}</b></div>}
      <div className="sl-pager__pages">
        {go(page - 1, <Icon name="chevron-left" />, { 'aria-label': 'Предыдущая страница' }, true)}
        {pageList(page, pages).map((n, i) => (n === 'gap'
          ? <span key={`g${i}`} className="sl-pager__gap" aria-hidden="true">…</span>
          : n === page
            ? <span key={n} className="sl-pager__btn" aria-current="page">{n}</span>
            : <Fragment key={n}>{go(n, n, { 'aria-label': `Страница ${n}` })}</Fragment>))}
        <span className="sl-pager__compact">{page} / {pages}</span>
        {go(page + 1, <Icon name="chevron-right" />, { 'aria-label': 'Следующая страница' }, true)}
      </div>
      {p.onPageSizeChange && p.pageSize && (
        <label className="sl-pager__size">
          По
          <select className="sl-select" aria-label="Записей на странице" value={p.pageSize} onChange={(e) => p.onPageSizeChange!(Number(e.target.value))}>
            {sizes.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      )}
    </nav>
  );
}, {
  n: '28', group: 'Навигация по страницам', name: 'Pagination', allowed: 'none',
  props: {
    page: { type: 'number', required: true }, pages: { type: 'number', required: true }, total: { type: 'number' }, pageSize: { type: 'number' },
    pageSizes: { type: 'number[]' }, onPageSizeChange: { type: 'function' }, onChange: { type: 'function' }, href: { type: '(page: number) => string' },
    linkAs: { type: 'component' },
  },
});
