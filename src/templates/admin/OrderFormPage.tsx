// Заказ: правка и создание. Сумма считается сама из цены товара и количества.
import { Breadcrumbs, Button, Card, DatePicker, Field, Form, Grid, PageHeader, Select, Stack } from '../../../index';
import { ORDER_STATUSES, TODAY, fullName, type AdminData, type Order, type OrderStatusId } from './data';
import { rules, useForm } from './form';
import { DeleteButton, OrderStatus, options } from './parts';
import { to } from './routes';

export interface OrderFormPageProps {
  data: AdminData;
  /** Заказ для правки; без него — новый. */
  order?: Order;
  onSave?: (order: Omit<Order, 'id'> & { id?: number }) => void;
  onDelete?: (order: Order) => void;
}

export function OrderFormPage({ data, order, onSave, onDelete }: OrderFormPageProps) {
  const form = useForm({
    customer_id: order ? String(order.customer_id) : '',
    product_id: order ? String(order.product_id) : '',
    quantity: order ? String(order.quantity) : '1',
    total: order ? String(order.total) : '',
    status: order?.status ?? 'new',
    date: order?.date ?? TODAY,
  }, {
    customer_id: [rules.required], product_id: [rules.required],
    quantity: [rules.required, rules.min(1)], total: [rules.required, rules.min(0)],
    status: [rules.required], date: [rules.required],
  });
  const { values: v, errors: e } = form;
  const title = order ? `Заказ №${order.id}` : 'Новый заказ';

  // Новая цена или количество — пересчитываем сумму.
  const recount = (productId: string, quantity: string) => {
    const price = data.products.find((p) => String(p.id) === productId)?.price;
    if (price != null && Number(quantity) > 0) form.set('total', String(price * Number(quantity)));
  };

  const save = () => form.submit((x) => onSave?.({
    id: order?.id, customer_id: Number(x.customer_id), product_id: Number(x.product_id),
    quantity: Number(x.quantity), total: Number(x.total), status: x.status as OrderStatusId, date: x.date,
  }));

  return (
    <Stack gap={4}>
      <Breadcrumbs items={[{ label: 'Заказы', href: to.orders(), icon: 'journal' }, { label: title }]} />
      <PageHeader title={title} aside={order ? <OrderStatus status={order.status} /> : undefined} />
      <Form onSubmit={save}>
        <Card>
          <Grid columns={2}>
            <Select label="Клиент" name="customer_id" value={v.customer_id} error={e.customer_id}
              options={options('— выберите —', data.customers.map((c) => ({ id: String(c.id), name: fullName(c) })))}
              onChange={(x) => form.set('customer_id', x)} />
            <Select label="Товар" name="product_id" value={v.product_id} error={e.product_id}
              options={options('— выберите —', data.products.map((p) => ({ id: String(p.id), name: p.name })))}
              onChange={(x) => { form.set('product_id', x); recount(x, v.quantity); }} />
            <Field label="Количество" name="quantity" type="number" inputMode="numeric" value={v.quantity} error={e.quantity}
              onChange={(x) => { form.set('quantity', x); recount(v.product_id, x); }} />
            <Field label="Сумма, ₽" name="total" type="number" inputMode="decimal" value={v.total} error={e.total}
              hint="Считается из цены и количества, можно поправить" onChange={(x) => form.set('total', x)} />
            <Select label="Статус" name="status" value={v.status} error={e.status}
              options={ORDER_STATUSES.map((s) => ({ value: s.id, label: s.name }))} onChange={(x) => form.set('status', x as OrderStatusId)} />
            <DatePicker label="Дата" name="date" today={TODAY} value={v.date || null} error={e.date}
              onChange={(x) => form.set('date', typeof x === 'string' ? x : x.from)} />
          </Grid>
          <Card.Foot>
            <Button type="submit" variant="primary" icon="check">Сохранить</Button>
            {!order && <Button href={to.orders()}>Отмена</Button>}
            {order && (
              <DeleteButton title={`Удалить ${title.toLowerCase()}?`} onConfirm={() => onDelete?.(order)}>
                Заказ исчезнет из списка и из карточки клиента. Отменить это нельзя.
              </DeleteButton>
            )}
          </Card.Foot>
        </Card>
      </Form>
    </Stack>
  );
}
