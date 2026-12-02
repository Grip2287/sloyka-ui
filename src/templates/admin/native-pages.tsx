// Страницы нативного шаблона (HTML + CSS): те же React-компоненты, отрисованные в HTML при сборке
// (scripts/gen-templates.js). В пакет как React-исходник не попадает.
import type { ReactNode } from 'react';
import { ThemeProvider } from '../../../index';
import { createDemoData } from './data';
import { AdminLayout } from './AdminLayout';
import { LoginPage } from './LoginPage';
import { DashboardPage } from './DashboardPage';
import { OrdersPage } from './OrdersPage';
import { OrderFormPage } from './OrderFormPage';
import { CustomersPage } from './CustomersPage';
import { CustomerPage } from './CustomerPage';
import { CustomerFormPage } from './CustomerFormPage';
import { ProductsPage } from './ProductsPage';
import { ProductFormPage } from './ProductFormPage';
import { StaticRender } from './parts';

export interface NativePage {
  file: string;
  title: string;
  node: ReactNode;
}

const data = createDemoData();
const order = data.orders.find((o) => o.id === 1004)!;
const customer = data.customers.find((c) => c.id === order.customer_id)!;
const product = data.products[0];

const page = (current: string, node: ReactNode) => (
  <StaticRender.Provider value>
    <ThemeProvider>
      <AdminLayout current={current} user="Администратор">{node}</AdminLayout>
    </ThemeProvider>
  </StaticRender.Provider>
);

export const PAGES: NativePage[] = [
  { file: 'login.html', title: 'Вход', node: <LoginPage /> },
  { file: 'index.html', title: 'Обзор', node: page('#/', <DashboardPage data={data} />) },
  { file: 'orders.html', title: 'Заказы', node: page('#/orders', <OrdersPage data={data} />) },
  { file: 'order.html', title: `Заказ №${order.id}`, node: page('#/orders', <OrderFormPage data={data} order={order} />) },
  { file: 'order-new.html', title: 'Новый заказ', node: page('#/orders', <OrderFormPage data={data} />) },
  { file: 'customers.html', title: 'Клиенты', node: page('#/customers', <CustomersPage data={data} />) },
  { file: 'customer.html', title: 'Карточка клиента', node: page('#/customers', <CustomerPage data={data} customer={customer} />) },
  { file: 'customer-edit.html', title: 'Правка клиента', node: page('#/customers', <CustomerFormPage customer={customer} />) },
  { file: 'customer-new.html', title: 'Новый клиент', node: page('#/customers', <CustomerFormPage />) },
  { file: 'products.html', title: 'Товары', node: page('#/products', <ProductsPage data={data} />) },
  { file: 'product.html', title: product.name, node: page('#/products', <ProductFormPage product={product} />) },
  { file: 'product-new.html', title: 'Новый товар', node: page('#/products', <ProductFormPage />) },
];
