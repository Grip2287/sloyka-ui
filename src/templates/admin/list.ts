// Список: поиск, фильтры, сортировка и страницы — в памяти браузера.
// С сервером: отправьте те же параметры (q, filters, sort, page, perPage) в запрос и покажите ответ.
import { useState } from 'react';

export interface ListQuery {
  /** Строка поиска. */
  q: string;
  /** Поля записи, по которым ищет поиск. */
  fields: string[];
  /** Фильтры «поле → значение»; пустое значение не фильтрует. */
  filters: Record<string, string>;
  /** 'поле:ASC' или 'поле:DESC'. */
  sort: string;
  page: number;
  perPage: number;
}

export interface ListResult<T> {
  rows: T[];
  total: number;
  pages: number;
  page: number;
}

export function queryList<T extends object>(all: T[], query: ListQuery): ListResult<T> {
  const get = (row: T, key: string) => (row as Record<string, unknown>)[key];
  const q = query.q.trim().toLowerCase();
  let rows = all.filter((row) => {
    if (q && !query.fields.some((f) => String(get(row, f) ?? '').toLowerCase().includes(q))) return false;
    return Object.entries(query.filters).every(([key, value]) => value === '' || String(get(row, key)) === value);
  });
  const [field, order] = query.sort.split(':');
  const dir = order === 'DESC' ? -1 : 1;
  rows = [...rows].sort((a, b) => {
    const x = get(a, field);
    const y = get(b, field);
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * dir;
    return String(x).localeCompare(String(y), 'ru') * dir;
  });
  const total = rows.length;
  const pages = Math.max(1, Math.ceil(total / query.perPage));
  const page = Math.min(Math.max(1, query.page), pages);
  return { rows: rows.slice((page - 1) * query.perPage, page * query.perPage), total, pages, page };
}

/** Состояние списка: поиск, фильтры, сортировка, страница. Смена условий возвращает на первую страницу. */
export function useListState(init: { sort: string; filters?: Record<string, string>; perPage?: number }) {
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState<Record<string, string>>(init.filters ?? {});
  const [sort, setSort] = useState(init.sort);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(init.perPage ?? 10);
  return {
    q, filters, sort, page, perPage, setPage,
    setQ: (v: string) => { setQ(v); setPage(1); },
    setFilter: (key: string, v: string) => { setFilters((f) => ({ ...f, [key]: v })); setPage(1); },
    setSort: (v: string) => { setSort(v); setPage(1); },
    setPerPage: (n: number) => { setPerPage(n); setPage(1); },
  };
}
