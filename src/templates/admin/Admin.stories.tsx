// Витрина шаблона «Админка магазина»: приложение целиком и каждая страница отдельно.
import type { ReactNode } from 'react';
import { ThemeProvider, ToastProvider } from '../../../index';
import { createDemoData } from './data';
import { AdminApp } from './AdminApp';
import { AdminLayout } from './AdminLayout';
import { DashboardPage } from './DashboardPage';
import { OrdersPage } from './OrdersPage';
import { OrderFormPage } from './OrderFormPage';
import { CustomersPage } from './CustomersPage';
import { CustomerPage } from './CustomerPage';
import { CustomerFormPage } from './CustomerFormPage';
import { ProductsPage } from './ProductsPage';
import { ProductFormPage } from './ProductFormPage';

export default {
  title: 'Шаблоны/Админка магазина',
  parameters: {
    layout: 'fullscreen', pair: false,
    docs: {
      description: {
        component: 'Готовая админка из компонентов Sloyka, без ra-core и библиотеки маршрутизации. React — `sloyka/templates/admin/react/`, '
          + 'HTML + CSS — `sloyka/native/templates/admin/` (те же страницы, переходы ссылками). Вход в демо — admin / admin.',
      },
    },
  },
};

const data = createDemoData();
const order = data.orders.find((o) => o.id === 1004)!;
const customer = data.customers.find((c) => c.id === order.customer_id)!;

// Тема — из переключателя Storybook (в проекте её запоминает сам <AdminTemplate />).
const Themed = ({ children }: { children: ReactNode }) => (
  <ThemeProvider defaultTheme={document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'} storageKey="sb-admin-theme">
    <ToastProvider>{children}</ToastProvider>
  </ThemeProvider>
);
const Page = ({ current, children }: { current: string; children: ReactNode }) => (
  <Themed><AdminLayout current={current} user="Администратор">{children}</AdminLayout></Themed>
);

export const App = {
  name: 'Приложение целиком',
  parameters: { docs: { description: { story: 'Войдите (admin / admin) и пройдите по разделам: поиск, фильтры, страницы, правка, удаление — всё работает в памяти браузера.' } } },
  render: () => <Themed><AdminApp /></Themed>,
};

export const Dashboard = { name: 'Обзор', render: () => <Page current="#/"><DashboardPage data={data} /></Page> };
export const Orders = { name: 'Заказы', render: () => <Page current="#/orders"><OrdersPage data={data} /></Page> };
export const Order = { name: 'Заказ', render: () => <Page current="#/orders"><OrderFormPage data={data} order={order} /></Page> };
export const Customers = { name: 'Клиенты', render: () => <Page current="#/customers"><CustomersPage data={data} /></Page> };
export const Customer = { name: 'Карточка клиента', render: () => <Page current="#/customers"><CustomerPage data={data} customer={customer} /></Page> };
export const CustomerNew = { name: 'Новый клиент', render: () => <Page current="#/customers"><CustomerFormPage /></Page> };
export const Products = { name: 'Товары', render: () => <Page current="#/products"><ProductsPage data={data} /></Page> };
export const Product = { name: 'Товар', render: () => <Page current="#/products"><ProductFormPage product={data.products[0]} /></Page> };
