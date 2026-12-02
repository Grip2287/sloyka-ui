import { Header, Footer, Button, Stack } from '../../index';
import { LINKS, FOOT, themed, SiteHeader } from './demo';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/35 · Шапка и подвал',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Шапка сайта: знак, разделы и действия справа. На телефоне разделы прячутся под кнопку «Меню». '
          + 'Подвал — одна строка: текст слева, ссылки справа; подходит и для сайта, и для каркаса админки (`<Shell footer={…}>`). '
          + 'Для админки сверху — `Topbar` (16).',
      },
    },
  },
};

export const Default = {
  name: 'Шапка и подвал',
  render: () => themed(
    <Stack gap={6}>
      <SiteHeader />
      <Header brand={{ mark: 'П', name: 'Пульт' }}><Button size="sm" href="#login">Войти</Button></Header>
      <Footer text="© 2026 «Пульт» · версия 4.2.0" links={FOOT} />
      <Footer text="© 2026 «Пульт»" />
    </Stack>,
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { links: 5, text: '© 2026 «Пульт» · версия 4.2.0' },
  argTypes: {
    links: { name: 'Разделов в шапке', control: { type: 'range', min: 0, max: 5, step: 1 } },
    text: { name: 'Текст подвала', control: 'text' },
  },
  render: (a: Args) => themed(
    <Stack gap={6}>
      <SiteHeader links={LINKS.slice(0, Number(a.links))} />
      <Footer text={a.text} links={FOOT} />
    </Stack>,
  ),
};
