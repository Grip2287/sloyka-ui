// «Обзор»: цифры, выручка по месяцам, заказы по статусам, последние заказы.
import { Banner, BarChart, Button, DonutChart, Grid, Link, PageHeader, Stack, Stats, Table, Text } from '../../../index';
import { YEAR, money, date, orderStatus, type AdminData } from './data';
import { OrderStatus } from './parts';
import { go, to } from './routes';

const MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];

// У DonutChart 4 тона и синий для первого пункта без тона: «Оплачен» идёт первым.
const DONUT = [
  { id: 'paid' }, { id: 'new', tone: 'off' }, { id: 'shipped', tone: 'warn' }, { id: 'delivered', tone: 'ok' }, { id: 'cancelled', tone: 'crit' },
] as const;

export function DashboardPage({ data }: { data: AdminData }) {
  const orders = [...data.orders].sort((a, b) => b.date.localeCompare(a.date));
  const done = orders.filter((o) => o.status !== 'cancelled');
  const revenue = done.reduce((s, o) => s + o.total, 0);
  const byMonth = MONTHS.map((_, m) => done.filter((o) => o.date.startsWith(`${YEAR}-${String(m + 1).padStart(2, '0')}`)).reduce((s, o) => s + o.total, 0));
  const months = Math.max(1, ...byMonth.map((v, i) => (v > 0 ? i + 1 : 0)));
  const low = data.products.filter((p) => p.stock < 5);

  return (
    <Stack gap={4}>
      <PageHeader title="Обзор" />
      {low.length > 0 && (
        <Banner tone="warn" icon="alert" title={`Заканчиваются товары: ${low.length}`}>
          {`${low.map((p) => `${p.name} (${p.stock} шт.)`).join(', ')}. Пополните склад.`}
        </Banner>
      )}
      <Stats items={[
        { label: 'Заказов', value: orders.length },
        { label: 'Выручка', value: money(revenue) },
        { label: 'Средний чек', value: money(done.length ? Math.round(revenue / done.length) : 0) },
        { label: 'Клиентов', value: data.customers.length },
      ]} />
      <Grid columns={2}>
        {/* в тысячах: подписи оси короче и помещаются на телефоне */}
        <BarChart title="Выручка по месяцам" note={`${YEAR} год, тыс. ₽, без отменённых заказов`}
          labels={MONTHS.slice(0, months)} values={byMonth.slice(0, months).map((v) => Math.round(v / 1000))} name="Выручка" unit=" тыс. ₽" />
        <DonutChart title="Заказы по статусам" totalLabel="заказов" name="Заказов"
          items={DONUT.map((d) => ({
            label: orderStatus(d.id).name,
            value: orders.filter((o) => o.status === d.id).length,
            tone: 'tone' in d ? d.tone : undefined,
          }))} />
      </Grid>
      <Text as="section">Последние заказы</Text>
      <Table rowKey="id" rows={orders.slice(0, 5)} onRowClick={(r) => go(to.order(r.id))} columns={[
        { key: 'id', title: '№', width: 'min', render: (r) => <Link href={to.order(r.id)}>{String(r.id)}</Link> },
        { key: 'date', title: 'Дата', render: (r) => date(r.date) },
        { key: 'total', title: 'Сумма', align: 'right', render: (r) => money(r.total) },
        { key: 'status', title: 'Статус', render: (r) => <OrderStatus status={r.status} /> },
      ]} />
      <Button icon="journal" href={to.orders()}>Все заказы</Button>
    </Stack>
  );
}
