import { Spinner, Skeleton, Button, Card, Stack } from '../../react';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/29 · Загрузка',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Спиннер — когда ждём короткое действие или ответ; блок «Загружаем…» — на месте списка. '
          + 'Скелетоны — серые заглушки на месте карточки, текста или таблицы, пока не пришли данные. Для кнопки есть свой вид: `<Button busy>`.',
      },
    },
  },
};

export const Default = {
  name: 'Загрузка',
  render: () => (
    <Stack gap={4}>
      <Stack direction="row" gap={3} align="center">
        <Spinner />
        <Spinner size="lg" />
        <Button variant="primary" busy>Сохранение</Button>
      </Stack>
      <Skeleton variant="card" />
      <Card><Skeleton variant="table" rows={3} /></Card>
      <Card><Spinner block label="Загружаем события…" /></Card>
    </Stack>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { variant: 'text', lines: 3, rows: 3, columns: 3 },
  argTypes: {
    variant: { name: 'Вид', control: 'select', options: ['text', 'card', 'table'] },
    lines: { name: 'Строк текста', control: { type: 'range', min: 1, max: 8 } },
    rows: { name: 'Строк таблицы', control: { type: 'range', min: 1, max: 8 } },
    columns: { name: 'Колонок таблицы', control: { type: 'range', min: 2, max: 6 } },
  },
  render: (a: Args) => <Card><Skeleton variant={a.variant} lines={a.lines} rows={a.rows} columns={a.columns} /></Card>,
};
