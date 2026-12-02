// Приложение целиком: вход, адреса страниц, данные в памяти и уведомления.
// Чтобы подключить сервер, замените setData(…) в save/remove своими запросами.
import { useEffect, useState } from 'react';
import { Button, Empty, ThemeProvider, ToastProvider, useToast } from '../../../index';
import { createDemoData, fullName, type AdminData } from './data';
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
import { sectionOf, to, useHashRoute } from './routes';

type Section = keyof AdminData;

export interface AdminAppProps {
  /** Данные при запуске. По умолчанию — демо-магазин. */
  initialData?: AdminData;
  /** Открыть сразу после входа (для витрины). */
  signedIn?: boolean;
}

export function AdminApp({ initialData, signedIn: startSignedIn = false }: AdminAppProps) {
  const [data, setData] = useState<AdminData>(() => initialData ?? createDemoData());
  const [user, setUser] = useState<string | null>(startSignedIn ? 'Администратор' : null);
  const { hash, route, navigate } = useHashRoute();
  const toast = useToast();

  // '#/login' — выход.
  useEffect(() => { if (route.page === 'login') setUser(null); }, [route.page]);

  if (!user || route.page === 'login') {
    return <LoginPage onLogin={() => { setUser('Администратор'); navigate(to.dashboard()); }} />;
  }

  /** Сохранить запись: новая получает следующий номер. */
  const save = <S extends Section>(section: S, record: Omit<AdminData[S][number], 'id'> & { id?: number }, done: string, next: (id: number) => string) => {
    const list = data[section] as { id: number }[];
    const id = record.id ?? Math.max(0, ...list.map((r) => r.id)) + 1;
    const row = { ...record, id };
    setData((d) => ({ ...d, [section]: record.id == null ? [row, ...d[section]] : (d[section] as { id: number }[]).map((r) => (r.id === id ? row : r)) }));
    toast.ok(done);
    navigate(next(id));
  };
  const remove = (section: Section, id: number, done: string, next: string) => {
    setData((d) => ({ ...d, [section]: (d[section] as { id: number }[]).filter((r) => r.id !== id) }));
    toast.ok(done);
    navigate(next);
  };

  const find = <S extends Section>(section: S, id: number) => (data[section] as { id: number }[]).find((r) => r.id === id) as AdminData[S][number] | undefined;

  const page = (() => {
    switch (route.page) {
      case 'dashboard': return <DashboardPage data={data} />;
      case 'orders': return <OrdersPage data={data} />;
      case 'order-new':
      case 'order': {
        const order = route.page === 'order' ? find('orders', route.id) : undefined;
        if (route.page === 'order' && !order) break;
        return <OrderFormPage key={hash} data={data} order={order}
          onSave={(o) => save('orders', o, o.id ? `Заказ №${o.id} сохранён` : 'Заказ создан', () => to.orders())}
          onDelete={(o) => remove('orders', o.id, `Заказ №${o.id} удалён`, to.orders())} />;
      }
      case 'customers': return <CustomersPage data={data} />;
      case 'customer': {
        const customer = find('customers', route.id);
        return customer ? <CustomerPage data={data} customer={customer} /> : null;
      }
      case 'customer-new':
      case 'customer-edit': {
        const customer = route.page === 'customer-edit' ? find('customers', route.id) : undefined;
        if (route.page === 'customer-edit' && !customer) break;
        return <CustomerFormPage key={hash} customer={customer}
          onSave={(c) => save('customers', c, `Клиент ${fullName(c)} сохранён`, (id) => to.customer(id))}
          onDelete={(c) => remove('customers', c.id, `Клиент ${fullName(c)} удалён`, to.customers())} />;
      }
      case 'products': return <ProductsPage data={data} />;
      case 'product-new':
      case 'product': {
        const product = route.page === 'product' ? find('products', route.id) : undefined;
        if (route.page === 'product' && !product) break;
        return <ProductFormPage key={hash} product={product}
          onSave={(p) => save('products', p, `Товар «${p.name}» сохранён`, () => to.products())}
          onDelete={(p) => remove('products', p.id, `Товар «${p.name}» удалён`, to.products())} />;
      }
    }
    return null;
  })();

  return (
    <AdminLayout current={sectionOf(hash)} user={user}>
      {page ?? <Empty icon="search" title="Страница не найдена" text="Её удалили или адрес набран с ошибкой."
        action={<Button href={to.dashboard()}>На обзор</Button>} />}
    </AdminLayout>
  );
}

/** Готовое приложение с темой и уведомлениями: <AdminTemplate /> в корне сайта. */
export function AdminTemplate(props: AdminAppProps) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AdminApp {...props} />
      </ToastProvider>
    </ThemeProvider>
  );
}
