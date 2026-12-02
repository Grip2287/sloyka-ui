// Товар: правка и создание.
import { Breadcrumbs, Button, Card, Field, Form, Grid, PageHeader, Select, Stack } from '../../../index';
import { CATEGORIES, type Product } from './data';
import { rules, useForm } from './form';
import { DeleteButton, StockStatus, options } from './parts';
import { to } from './routes';

export interface ProductFormPageProps {
  /** Товар для правки; без него — новый. */
  product?: Product;
  onSave?: (product: Omit<Product, 'id'> & { id?: number }) => void;
  onDelete?: (product: Product) => void;
}

export function ProductFormPage({ product, onSave, onDelete }: ProductFormPageProps) {
  const form = useForm({
    name: product?.name ?? '',
    category: product?.category ?? '',
    price: product ? String(product.price) : '',
    stock: product ? String(product.stock) : '0',
  }, {
    name: [rules.required], category: [rules.required], price: [rules.required, rules.min(0)], stock: [rules.required, rules.min(0)],
  });
  const { values: v, errors: e } = form;
  const title = product?.name ?? 'Новый товар';

  return (
    <Stack gap={4}>
      <Breadcrumbs items={[{ label: 'Товары', href: to.products(), icon: 'layers' }, { label: title }]} />
      <PageHeader title={title} aside={product ? <StockStatus stock={product.stock} /> : undefined} />
      <Form onSubmit={() => form.submit((x) => onSave?.({ id: product?.id, name: x.name, category: x.category, price: Number(x.price), stock: Number(x.stock) }))}>
        <Card>
          <Grid columns={2}>
            <Field label="Название" name="name" value={v.name} error={e.name} onChange={(x) => form.set('name', x)} />
            <Select label="Категория" name="category" value={v.category} error={e.category}
              options={options('— выберите —', CATEGORIES)} onChange={(x) => form.set('category', x)} />
            <Field label="Цена, ₽" name="price" type="number" inputMode="decimal" value={v.price} error={e.price} onChange={(x) => form.set('price', x)} />
            <Field label="На складе, шт." name="stock" type="number" inputMode="numeric" value={v.stock} error={e.stock} onChange={(x) => form.set('stock', x)} />
          </Grid>
          <Card.Foot>
            <Button type="submit" variant="primary" icon="check">Сохранить</Button>
            {!product && <Button href={to.products()}>Отмена</Button>}
            {product && (
              <DeleteButton title={`Удалить товар «${title}»?`} onConfirm={() => onDelete?.(product)}>
                Товар пропадёт из каталога. Старые заказы с ним останутся. Отменить это нельзя.
              </DeleteButton>
            )}
          </Card.Foot>
        </Card>
      </Form>
    </Stack>
  );
}
