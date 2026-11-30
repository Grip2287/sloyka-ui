import { DatePicker, Card } from '../../react';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/30 · Выбор даты',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Поле с календарём. Одна дата выбирается щелчком; период — двумя щелчками или готовым вариантом слева («7 дней», «Этот месяц»), затем «Применить». '
          + 'Стрелки двигают день, Esc закрывает. На узком месте готовые периоды встают строкой над календарём.',
      },
    },
  },
};

export const Default = {
  name: 'Выбор периода',
  render: () => (
    <Card>
      <DatePicker label="Период" mode="range" today="2026-11-30" defaultValue={{ from: '2026-11-17', to: '2026-11-23' }} defaultOpen />
    </Card>
  ),
};

export const Single = {
  name: 'Одна дата',
  render: () => (
    <Card>
      <DatePicker label="Дата проверки" today="2026-11-30" defaultValue="2026-11-30" defaultOpen />
    </Card>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { mode: 'range', presets: true, label: 'Период' },
  argTypes: {
    mode: { name: 'Режим', control: 'select', options: ['single', 'range'] },
    presets: { name: 'Готовые периоды', control: 'boolean' },
    label: { name: 'Подпись', control: 'text' },
  },
  render: (a: Args) => (
    <Card><DatePicker key={a.mode} label={a.label} mode={a.mode} presets={a.presets} today="2026-11-30" /></Card>
  ),
};
