// «Товары»: поиск, категория, сортировка, таблица и страницы.
import { Button, Link, PageHeader, Search, Select, Stack, Table, Tag, Text, Toolbar } from '../../../index';
import { CATEGORIES, money, type AdminData } from './data';
import { queryList, useListState } from './list';
import { ListPager, StockStatus, options } from './parts';
import { go, to } from './routes';

const SORTS = [
  { value: 'name:ASC', label: 'По названию' },
  { value: 'price:ASC', label: 'Сначала дешёвые' },
  { value: 'price:DESC', label: 'Сначала дорогие' },
  { value: 'stock:ASC', label: 'Меньше всего на складе' },
];

export function ProductsPage({ data }: { data: AdminData }) {
  const list = useListState({ sort: 'name:ASC', filters: { category: '' } });
  const result = queryList(data.products, { ...list, fields: ['name'] });

  return (
    <Stack gap={4}>
      <PageHeader title="Товары" aside={<Text tone="muted">Всего: {data.products.length}</Text>} />
      <Toolbar>
        <Search placeholder="Поиск товара" value={list.q} onChange={list.setQ} />
        <Select aria-label="Категория" value={list.filters.category} onChange={(v) => list.setFilter('category', v)} options={options('Все категории', CATEGORIES)} />
        <Select aria-label="Сортировка" value={list.sort} onChange={list.setSort} options={SORTS} />
        <Toolbar.End>
          <Button variant="primary" icon="plus" href={to.productNew()}>Новый товар</Button>
        </Toolbar.End>
      </Toolbar>
      <Table rowKey="id" rows={result.rows} empty="Ничего не найдено — измените поиск или фильтры" onRowClick={(r) => go(to.product(r.id))} columns={[
        { key: 'name', title: 'Товар', render: (r) => <Link href={to.product(r.id)}>{r.name}</Link> },
        { key: 'category', title: 'Категория', render: (r) => <Tag>{r.category}</Tag> },
        { key: 'price', title: 'Цена', align: 'right', render: (r) => money(r.price) },
        { key: 'stock', title: 'Склад', render: (r) => <StockStatus stock={r.stock} /> },
      ]} />
      <ListPager result={result} perPage={list.perPage} onPage={list.setPage} onPerPage={list.setPerPage} />
    </Stack>
  );
}
