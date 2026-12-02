// «Заказы»: поиск, фильтр по статусу, сортировка, таблица и страницы.
import { Button, Link, PageHeader, Search, Select, Stack, Table, Text, Toolbar } from '../../../index';
import { ORDER_STATUSES, date, fullName, money, type AdminData } from './data';
import { queryList, useListState } from './list';
import { ListPager, OrderStatus, options } from './parts';
import { go, to } from './routes';

const SORTS = [
  { value: 'date:DESC', label: 'Сначала новые' },
  { value: 'date:ASC', label: 'Сначала старые' },
  { value: 'total:DESC', label: 'Сначала дорогие' },
  { value: 'total:ASC', label: 'Сначала дешёвые' },
];

export function OrdersPage({ data }: { data: AdminData }) {
  const list = useListState({ sort: 'date:DESC', filters: { status: '' } });
  // Поиск по номеру, клиенту и товару: собираем строки с этими полями.
  const rows = data.orders.map((o) => {
    const c = data.customers.find((x) => x.id === o.customer_id);
    const p = data.products.find((x) => x.id === o.product_id);
    return { ...o, customer: fullName(c), product: p?.name ?? '—' };
  });
  const result = queryList(rows, { ...list, fields: ['id', 'customer', 'product'] });

  return (
    <Stack gap={4}>
      <PageHeader title="Заказы" aside={<Text tone="muted">Всего: {data.orders.length}</Text>} />
      <Toolbar>
        <Search placeholder="Номер, клиент или товар" value={list.q} onChange={list.setQ} />
        <Select aria-label="Статус" value={list.filters.status} onChange={(v) => list.setFilter('status', v)} options={options('Все статусы', ORDER_STATUSES)} />
        <Select aria-label="Сортировка" value={list.sort} onChange={list.setSort} options={SORTS} />
        <Toolbar.End>
          <Button variant="primary" icon="plus" href={to.orderNew()}>Новый заказ</Button>
        </Toolbar.End>
      </Toolbar>
      <Table rowKey="id" rows={result.rows} empty="Ничего не найдено — измените поиск или фильтры" onRowClick={(r) => go(to.order(r.id))} columns={[
        { key: 'id', title: '№', width: 'min', render: (r) => <Link href={to.order(r.id)}>{String(r.id)}</Link> },
        { key: 'date', title: 'Дата', width: 'min', render: (r) => date(r.date) },
        { key: 'customer', title: 'Клиент', render: (r) => <Text inline weight="strong">{r.customer}</Text> },
        { key: 'product', title: 'Товар' },
        { key: 'quantity', title: 'Кол-во', align: 'right', width: 'min' },
        { key: 'total', title: 'Сумма', align: 'right', render: (r) => money(r.total) },
        { key: 'status', title: 'Статус', render: (r) => <OrderStatus status={r.status} /> },
      ]} />
      <ListPager result={result} perPage={list.perPage} onPage={list.setPage} onPerPage={list.setPerPage} />
    </Stack>
  );
}
