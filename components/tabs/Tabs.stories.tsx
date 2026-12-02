import { Tabs, Card, Text } from '../../index';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/27 · Вкладки',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Разделы одной страницы: «Обзор», «Камеры», «События». Число рядом с названием — сколько внутри, красное — есть проблемы. '
          + 'Переключаются щелчком и стрелками. На узком месте вкладки встают плитками в несколько рядов — без прокрутки.',
      },
    },
  },
};

const ITEMS = [
  { value: 'overview', label: 'Обзор', content: <Text>Состояние объекта и последние события.</Text> },
  { value: 'cams', label: 'Камеры', count: 4, content: <Text>Четыре камеры, все на связи.</Text> },
  { value: 'events', label: 'События', count: 3, tone: 'crit' as const, content: <Text>Три события требуют внимания.</Text> },
  { value: 'access', label: 'Доступ', content: <Text>Кто может смотреть и управлять.</Text> },
  { value: 'log', label: 'Журнал', content: <Text>Все действия с объектом.</Text> },
];

export const Default = {
  name: 'Вкладки',
  render: () => <Card><Tabs aria-label="Разделы объекта" items={ITEMS} /></Card>,
};

export const Playground = {
  name: 'Песочница',
  args: { count: 5, selected: 'events' },
  argTypes: {
    count: { name: 'Вкладок', control: { type: 'range', min: 2, max: 5 } },
    selected: { name: 'Выбрана', control: 'select', options: ITEMS.map((i) => i.value) },
  },
  render: (a: Args) => {
    const items = ITEMS.slice(0, a.count);
    return <Card><Tabs key={`${a.count}-${a.selected}`} aria-label="Разделы объекта" items={items} defaultValue={a.selected} /></Card>;
  },
};
