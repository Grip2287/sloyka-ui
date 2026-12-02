// Каркас админки: верхняя панель, боковое меню, рабочая область и подвал.
import type { ReactNode } from 'react';
import { Button, Footer, Nav, Shell, ThemeToggle, Topbar } from '../../../index';
import { to } from './routes';

export const BRAND = { mark: 'S', name: 'SLOYKA' };

export interface AdminLayoutProps {
  /** Раздел меню, который сейчас открыт: '#/', '#/orders', '#/customers', '#/products'. */
  current: string;
  /** Имя пользователя на кнопке профиля. */
  user: string;
  children?: ReactNode;
}

export function AdminLayout({ current, user, children }: AdminLayoutProps) {
  return (
    <Shell
      topbar={
        <Topbar brand={BRAND} title="Панель администрирования">
          <ThemeToggle />
          <Button size="sm" icon="user" hideLabelOnPhone>{user}</Button>
          <Button size="sm" iconOnly icon="logout" variant="danger" aria-label="Выйти" href={to.login()} />
        </Topbar>
      }
      nav={
        <Nav current={current}>
          <Nav.Section title="Магазин" />
          <Nav.Item href={to.dashboard()} icon="grid">Обзор</Nav.Item>
          <Nav.Item href={to.orders()} icon="journal">Заказы</Nav.Item>
          <Nav.Item href={to.customers()} icon="users">Клиенты</Nav.Item>
          <Nav.Item href={to.products()} icon="layers">Товары</Nav.Item>
        </Nav>
      }
      footer={
        <Footer text="© 2026 SLOYKA · Панель администрирования"
          links={[{ label: 'Руководство Sloyka', href: 'https://github.com/Grip2287/sloyka-ui/blob/main/docs/GUIDE.md' }]} />
      }
    >
      {children}
    </Shell>
  );
}
