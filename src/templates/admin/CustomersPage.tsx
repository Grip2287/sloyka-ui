// «Клиенты»: поиск, город, VIP, сортировка, таблица и страницы.
import { Button, Link, PageHeader, Search, Select, Stack, Table, Text, Toolbar } from '../../../index';
import { CITIES, date, fullName, type AdminData } from './data';
import { queryList, useListState } from './list';
import { ListPager, VipTag, options } from './parts';
import { go, to } from './routes';

const SORTS = [
  { value: 'last_name:ASC', label: 'По фамилии' },
  { value: 'registered_at:DESC', label: 'Сначала новые' },
  { value: 'registered_at:ASC', label: 'Сначала давние' },
];

export function CustomersPage({ data }: { data: AdminData }) {
  const list = useListState({ sort: 'last_name:ASC', filters: { city: '', vip: '' } });
  const rows = data.customers.map((c) => ({ ...c, name: fullName(c) }));
  const result = queryList(rows, { ...list, fields: ['name', 'email'] });

  return (
    <Stack gap={4}>
      <PageHeader title="Клиенты" aside={<Text tone="muted">Всего: {data.customers.length}</Text>} />
      <Toolbar>
        <Search placeholder="Имя, фамилия или email" value={list.q} onChange={list.setQ} />
        <Select aria-label="Город" value={list.filters.city} onChange={(v) => list.setFilter('city', v)} options={options('Все города', CITIES)} />
        <Select aria-label="VIP" value={list.filters.vip} onChange={(v) => list.setFilter('vip', v)}
          options={[{ value: '', label: 'Все клиенты' }, { value: 'true', label: 'Только VIP' }]} />
        <Select aria-label="Сортировка" value={list.sort} onChange={list.setSort} options={SORTS} />
        <Toolbar.End>
          <Button variant="primary" icon="plus" href={to.customerNew()}>Новый клиент</Button>
        </Toolbar.End>
      </Toolbar>
      <Table rowKey="id" rows={result.rows} empty="Ничего не найдено — измените поиск или фильтры" onRowClick={(r) => go(to.customer(r.id))} columns={[
        { key: 'name', title: 'Клиент', render: (r) => <Link href={to.customer(r.id)}>{r.name}</Link> },
        { key: 'email', title: 'Email' },
        { key: 'city', title: 'Город' },
        { key: 'vip', title: 'Статус', width: 'min', render: (r) => <VipTag vip={r.vip} /> },
        { key: 'registered_at', title: 'С нами с', width: 'min', render: (r) => date(r.registered_at) },
      ]} />
      <ListPager result={result} perPage={list.perPage} onPage={list.setPage} onPerPage={list.setPerPage} />
    </Stack>
  );
}
