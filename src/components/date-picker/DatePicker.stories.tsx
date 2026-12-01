import { DatePicker, Card, Stack } from '../../react';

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

export const WithError = {
  name: 'Ошибка и пояснение',
  parameters: { docs: { description: { story: 'Как у `Field`: `hint` — пояснение под полем, `error` — красный текст и красная рамка; поле получает `aria-invalid`, а текст связан с ним через `aria-describedby`.' } } },
  render: () => (
    <Card>
      <Stack gap={4}>
        <DatePicker label="Дата доставки" hint="Привезём с 9 до 18" error="Обязательное поле" today="2026-11-30" />
        <DatePicker label="Период отчёта" mode="range" hint="Не больше 31 дня" today="2026-11-30" />
      </Stack>
    </Card>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { mode: 'range', presets: true, label: 'Период', hint: '', error: '' },
  argTypes: {
    mode: { name: 'Режим', control: 'select', options: ['single', 'range'] },
    presets: { name: 'Готовые периоды', control: 'boolean' },
    label: { name: 'Подпись', control: 'text' },
    hint: { name: 'Пояснение', control: 'text' },
    error: { name: 'Ошибка', control: 'text' },
  },
  render: (a: Args) => (
    <Card><DatePicker key={a.mode} label={a.label} mode={a.mode} presets={a.presets} hint={a.hint || undefined} error={a.error || undefined} today="2026-11-30" /></Card>
  ),
};
