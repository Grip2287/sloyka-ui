import { useState } from 'react';
import { Confirm, Button, Stack, Text } from '../../react';
import { StaticConfirm } from '../../../.storybook/static';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/31 · Окно подтверждения',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Вопрос перед важным действием. Для удаления и необратимого — красная кнопка и ввод названия; для обычного — жёлтая иконка без ввода. '
          + 'Первые примеры — снимок вида; живое окно (<Confirm>) — в примере «Открыть по кнопке».',
      },
    },
  },
};

export const Default = {
  name: 'Окно подтверждения',
  render: () => (
    <Stack gap={4}>
      <StaticConfirm title="Удалить объект «КПП-1»?" requireText="КПП-1" confirmLabel="Удалить">
        Вместе с ним удалятся <b>4 камеры</b> и <b>1 280 событий</b>. Отменить это нельзя.
      </StaticConfirm>
      <StaticConfirm title="Перезагрузить 3 устройства?" tone="warn" confirmLabel="Перезагрузить">Камеры будут недоступны около минуты.</StaticConfirm>
    </Stack>
  ),
};

function LiveDemo() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <Stack gap={3}>
      <Button variant="danger" icon="trash" onClick={() => setOpen(true)}>Удалить объект</Button>
      {done && <Text tone="muted">Объект удалён (пример).</Text>}
      <Confirm title="Удалить объект «КПП-1»?" open={open} onOpenChange={setOpen} requireText="КПП-1" confirmLabel="Удалить" onConfirm={() => setDone(true)}>
        Вместе с ним удалятся <b>4 камеры</b> и <b>1 280 событий</b>. Отменить это нельзя.
      </Confirm>
    </Stack>
  );
}

export const Live = {
  name: 'Открыть по кнопке',
  parameters: { pair: false },
  render: () => <LiveDemo />,
};

export const Playground = {
  name: 'Песочница',
  args: { title: 'Удалить объект «КПП-1»?', text: 'Отменить это нельзя.', tone: 'crit', confirmLabel: 'Удалить', requireText: 'КПП-1' },
  argTypes: {
    title: { name: 'Вопрос', control: 'text' },
    text: { name: 'Пояснение', control: 'text' },
    tone: { name: 'Тон', control: 'select', options: ['crit', 'warn'] },
    confirmLabel: { name: 'Главная кнопка', control: 'text' },
    requireText: { name: 'Ввести для подтверждения (пусто — нет)', control: 'text' },
  },
  render: (a: Args) => (
    <StaticConfirm title={a.title} tone={a.tone} confirmLabel={a.confirmLabel} requireText={a.requireText || undefined}>{a.text}</StaticConfirm>
  ),
};
