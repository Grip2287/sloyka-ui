import { DonutChart, ShareBar, Stack } from '../../index';
import { DEVICES, STORAGE } from './demo';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/26 · Диаграммы',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Кольцевая диаграмма и полоса долей: из чего состоит целое. При наведении на часть остальные гаснут, подсказка называет часть, её число и долю. '
          + 'Цвета состояний (`tone`) — для статусов, без них — цвета серий по порядку.',
      },
    },
  },
};

export const Default = {
  name: 'Диаграммы',
  render: () => (
    <Stack gap={4}>
      <DonutChart title="Устройства по состоянию" items={DEVICES} totalLabel="устройств" />
      <ShareBar title="Хранилище" note="8 ТБ" total={8} unit=" ТБ" items={STORAGE} />
    </Stack>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { online: 128, warn: 9, crit: 3, off: 12, video: 4.1, logs: 1.2, backup: 0.5, total: 8 },
  argTypes: {
    online: { name: 'В сети', control: { type: 'number', min: 0 } },
    warn: { name: 'Предупреждение', control: { type: 'number', min: 0 } },
    crit: { name: 'Авария', control: { type: 'number', min: 0 } },
    off: { name: 'Не в сети', control: { type: 'number', min: 0 } },
    video: { name: 'Видео, ТБ', control: { type: 'number', min: 0, step: 0.1 } },
    logs: { name: 'Журналы, ТБ', control: { type: 'number', min: 0, step: 0.1 } },
    backup: { name: 'Резервные копии, ТБ', control: { type: 'number', min: 0, step: 0.1 } },
    total: { name: 'Всего, ТБ', control: { type: 'number', min: 0, step: 0.5 } },
  },
  render: (a: Args) => (
    <Stack gap={4}>
      <DonutChart title="Устройства по состоянию" totalLabel="устройств" items={[
        { label: 'В сети', value: Number(a.online), tone: 'ok' }, { label: 'Предупреждение', value: Number(a.warn), tone: 'warn' },
        { label: 'Авария', value: Number(a.crit), tone: 'crit' }, { label: 'Не в сети', value: Number(a.off), tone: 'off' },
      ]} />
      <ShareBar title="Хранилище" total={Number(a.total)} unit=" ТБ" items={[
        { label: 'Видео', value: Number(a.video) }, { label: 'Журналы', value: Number(a.logs) }, { label: 'Резервные копии', value: Number(a.backup) },
      ]} />
    </Stack>
  ),
};
