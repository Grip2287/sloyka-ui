// Адреса страниц после «#»: работают без сервера и без библиотеки маршрутизации.
// С react-router или Next.js замените to.* своими путями и передайте linkAs в компоненты Sloyka.
import { useEffect, useState } from 'react';

export type Route =
  | { page: 'dashboard' | 'login' | 'orders' | 'order-new' | 'customers' | 'customer-new' | 'products' | 'product-new' | 'not-found' }
  | { page: 'order' | 'customer' | 'customer-edit' | 'product'; id: number };

export const to = {
  dashboard: () => '#/',
  /** Выход: открывает страницу входа. */
  login: () => '#/login',
  orders: () => '#/orders',
  orderNew: () => '#/orders/new',
  order: (id: number) => `#/orders/${id}`,
  customers: () => '#/customers',
  customerNew: () => '#/customers/new',
  customer: (id: number) => `#/customers/${id}`,
  customerEdit: (id: number) => `#/customers/${id}/edit`,
  products: () => '#/products',
  productNew: () => '#/products/new',
  product: (id: number) => `#/products/${id}`,
};

const SECTIONS = { orders: 'order', customers: 'customer', products: 'product' } as const;

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts.length === 0) return { page: 'dashboard' };
  if (parts.length === 1 && parts[0] === 'login') return { page: 'login' };
  const one = SECTIONS[parts[0] as keyof typeof SECTIONS];
  if (!one) return { page: 'not-found' };
  if (parts.length === 1) return { page: parts[0] as 'orders' | 'customers' | 'products' };
  if (parts[1] === 'new' && parts.length === 2) return { page: `${one}-new` as 'order-new' };
  const id = Number(parts[1]);
  if (!Number.isInteger(id)) return { page: 'not-found' };
  if (parts.length === 2) return { page: one, id };
  if (parts.length === 3 && parts[2] === 'edit' && one === 'customer') return { page: 'customer-edit', id };
  return { page: 'not-found' };
}

/** Раздел меню для адреса: '#/orders/1004' → '#/orders'. */
export const sectionOf = (hash: string) => `#/${hash.replace(/^#\/?/, '').split('/')[0] ?? ''}`;

/** Переход по адресу из обработчика (например, щелчок по строке таблицы). */
export const go = (href: string) => { window.location.hash = href.slice(1); };

/** Текущий адрес после «#» и переход на другой. */
export function useHashRoute() {
  const read = () => (typeof window === 'undefined' ? '' : window.location.hash);
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const on = () => { setHash(read()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return { hash: hash || '#/', route: parseRoute(hash), navigate: go };
}
