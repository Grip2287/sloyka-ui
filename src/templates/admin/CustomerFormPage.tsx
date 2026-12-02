// Клиент: правка и создание.
import { Breadcrumbs, Button, Card, DatePicker, Field, Form, Grid, PageHeader, Select, Stack, Switch } from '../../../index';
import { CITIES, TODAY, fullName, type Customer } from './data';
import { rules, useForm } from './form';
import { DeleteButton, options } from './parts';
import { to } from './routes';

export interface CustomerFormPageProps {
  /** Клиент для правки; без него — новый. */
  customer?: Customer;
  onSave?: (customer: Omit<Customer, 'id'> & { id?: number }) => void;
  onDelete?: (customer: Customer) => void;
}

export function CustomerFormPage({ customer, onSave, onDelete }: CustomerFormPageProps) {
  const form = useForm({
    first_name: customer?.first_name ?? '',
    last_name: customer?.last_name ?? '',
    email: customer?.email ?? '',
    city: customer?.city ?? '',
    registered_at: customer?.registered_at ?? TODAY,
    vip: customer?.vip ?? false,
  }, {
    first_name: [rules.required], last_name: [rules.required], email: [rules.required, rules.email], registered_at: [rules.required],
  });
  const { values: v, errors: e } = form;
  const title = customer ? fullName(customer) : 'Новый клиент';
  const back = customer ? to.customer(customer.id) : to.customers();
  const crumbs = customer
    ? [{ label: 'Клиенты', href: to.customers(), icon: 'users' as const }, { label: title, href: to.customer(customer.id) }, { label: 'Правка' }]
    : [{ label: 'Клиенты', href: to.customers(), icon: 'users' as const }, { label: title }];

  return (
    <Stack gap={4}>
      <Breadcrumbs items={crumbs} />
      <PageHeader title={title} />
      <Form onSubmit={() => form.submit((x) => onSave?.({ ...x, id: customer?.id }))}>
        <Card>
          <Grid columns={2}>
            <Field label="Имя" name="first_name" value={v.first_name} error={e.first_name} autoComplete="given-name" onChange={(x) => form.set('first_name', x)} />
            <Field label="Фамилия" name="last_name" value={v.last_name} error={e.last_name} autoComplete="family-name" onChange={(x) => form.set('last_name', x)} />
            <Field label="Email" name="email" type="email" value={v.email} error={e.email} autoComplete="email" onChange={(x) => form.set('email', x)} />
            <Select label="Город" name="city" value={v.city} options={options('— не выбран —', CITIES)} onChange={(x) => form.set('city', x)} />
            <DatePicker label="Клиент с" name="registered_at" today={TODAY} value={v.registered_at || null} error={e.registered_at}
              onChange={(x) => form.set('registered_at', typeof x === 'string' ? x : x.from)} />
            <Switch name="vip" checked={v.vip} onChange={(x) => form.set('vip', x)}>VIP-клиент</Switch>
          </Grid>
          <Card.Foot>
            <Button type="submit" variant="primary" icon="check">Сохранить</Button>
            {!customer && <Button href={back}>Отмена</Button>}
            {customer && (
              <DeleteButton title={`Удалить клиента «${title}»?`} requireText={customer.last_name} onConfirm={() => onDelete?.(customer)}>
                Его заказы останутся, но без имени клиента. Для подтверждения введите фамилию.
              </DeleteButton>
            )}
          </Card.Foot>
        </Card>
      </Form>
    </Stack>
  );
}
