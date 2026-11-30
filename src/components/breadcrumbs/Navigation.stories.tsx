import { useState } from 'react';
import { Breadcrumbs, Pagination, Card, Stack, Text } from '../../react';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/28 · Навигация по страницам',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Хлебные крошки — путь до текущей страницы над заголовком; на узком месте середина пути сворачивается в «…». '
          + 'Пагинация — переход по страницам длинного списка: кнопками (onChange) или ссылками (href); на узком месте — стрелки и «6 / 16».',
      },
    },
  },
};

const PATH = [
  { label: 'Объекты', href: '#objects', icon: 'home' as const }, { label: 'Москва', href: '#msk' }, { label: 'Север', href: '#north' },
  { label: 'КПП-1', href: '#kpp-1' }, { label: 'Камера 3' },
];

function PagerDemo() {
  const [page, setPage] = useState(6);
  const [size, setSize] = useState(20);
  return <Pagination page={page} pages={Math.ceil(312 / size)} total={312} pageSize={size} onChange={setPage} onPageSizeChange={(s) => { setSize(s); setPage(1); }} />;
}

export const Default = {
  name: 'Крошки и страницы',
  render: () => (
    <Stack gap={4}>
      <Card>
        <Stack gap={2}>
          <Breadcrumbs items={PATH} />
          <Text as="page">Камера 3</Text>
        </Stack>
      </Card>
      <Card><Breadcrumbs items={[{ label: 'Настройки', href: '#settings' }, { label: 'Пользователи и роли' }]} /></Card>
      <Card><PagerDemo /></Card>
      <Card><Pagination page={1} pages={3} href={(p) => `#page-${p}`} /></Card>
    </Stack>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { depth: 5, page: 6, pages: 16 },
  argTypes: {
    depth: { name: 'Уровней пути', control: { type: 'range', min: 2, max: 5 } },
    page: { name: 'Страница', control: { type: 'number', min: 1 } },
    pages: { name: 'Всего страниц', control: { type: 'number', min: 1 } },
  },
  render: (a: Args) => (
    <Stack gap={4}>
      <Card><Breadcrumbs items={[...PATH.slice(0, a.depth - 1), PATH[4]!]} /></Card>
      <Card><Pagination page={Number(a.page)} pages={Number(a.pages)} total={Number(a.pages) * 20} pageSize={20} onChange={() => {}} /></Card>
    </Stack>
  ),
};
