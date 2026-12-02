// Карточка клиента: цифры, контакты и его заказы.
import { Breadcrumbs, Button, Card, KeyValue, Link, PageHeader, Stack, Stats, Table, Tag, Text } from '../../../index';
import { date, fullName, money, type AdminData, type Customer } from './data';
import { OrderStatus } from './parts';
import { go, to } from './routes';

export function CustomerPage({ data, customer }: { data: AdminData; customer: Customer }) {
  const orders = data.orders.filter((o) => o.customer_id === customer.id).sort((a, b) => b.date.localeCompare(a.date));
  const paid = orders.filter((o) => o.status !== 'cancelled');
  const sum = paid.reduce((s, o) => s + o.total, 0);
  const name = fullName(customer);

  return (
    <Stack gap={4}>
      <Breadcrumbs items={[{ label: 'Клиенты', href: to.customers(), icon: 'users' }, { label: name }]} />
      <PageHeader title={name} aside={customer.vip ? <Tag tone="solid">VIP</Tag> : undefined} />
      <Stats items={[
        { label: 'Заказов', value: orders.length },
        { label: 'Сумма покупок', value: money(sum) },
        { label: 'Средний чек', value: money(paid.length ? Math.round(sum / paid.length) : 0) },
      ]} />
      <Card>
        <Card.Head title="Контакты" icon="user" />
        <KeyValue items={[['Email', customer.email], ['Город', customer.city || '—'], ['Клиент с', date(customer.registered_at)]]} />
        <Card.Foot>
          <Button icon="edit" href={to.customerEdit(customer.id)}>Редактировать</Button>
        </Card.Foot>
      </Card>
      <Text as="section">Заказы клиента</Text>
      <Table rowKey="id" rows={orders} empty="Заказов пока нет" onRowClick={(r) => go(to.order(r.id))} columns={[
        { key: 'id', title: '№', width: 'min', render: (r) => <Link href={to.order(r.id)}>{String(r.id)}</Link> },
        { key: 'date', title: 'Дата', render: (r) => date(r.date) },
        { key: 'total', title: 'Сумма', align: 'right', render: (r) => money(r.total) },
        { key: 'status', title: 'Статус', render: (r) => <OrderStatus status={r.status} /> },
      ]} />
    </Stack>
  );
}
