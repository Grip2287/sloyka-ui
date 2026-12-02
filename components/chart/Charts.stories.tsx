import { LineChart, AreaChart, BarChart, TrendCard, Grid, Stack } from '../../index';
import { DAYS, NET, HOURS, CPU, EVENTS, DATES } from './demo';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/25 · Графики',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Линейный график, график с областью, столбчатый график и плитка со спарклайном. Подсказка при наведении и касании работает без скрипта; '
          + 'на узкой карточке график ниже, а подписи по оси реже. Для скринридера данные дублируются текстом.',
      },
    },
  },
};

export const Default = {
  name: 'Графики',
  render: () => (
    <Stack gap={4}>
      <LineChart title="Трафик сети" note="За 7 дней, Гбит/с" labels={DAYS} series={NET} unit=" Гбит/с" />
      <AreaChart title="Загрузка процессора" note="За 24 ч, %" labels={HOURS} values={CPU} name="Загрузка" unit=" %" threshold={80} thresholdLabel="порог 80 %" />
      <BarChart title="События" note="За 14 дней" labels={DATES} values={EVENTS} name="Событий" />
      <Grid columns="auto" min="sm">
        <TrendCard label="Камер в сети" value={128} delta="+4" deltaTone="ok" note="за неделю" values={[120, 122, 121, 124, 125, 124, 126, 127, 126, 128, 127, 128]} />
        <TrendCard label="Событий сегодня" value={342} delta="+12 %" deltaTone="crit" note="ко вчера" values={[210, 260, 240, 300, 280, 310, 290, 330, 300, 320, 310, 342]} />
        <TrendCard label="Хранилище" value="72 %" delta="+14" note="п. за месяц" values={[58, 59, 61, 62, 63, 64, 66, 67, 68, 70, 71, 72]} />
      </Grid>
    </Stack>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { title: 'Трафик сети', note: 'За 7 дней, Гбит/с', unit: ' Гбит/с', series: 2 },
  argTypes: {
    title: { name: 'Заголовок', control: 'text' },
    note: { name: 'Пояснение', control: 'text' },
    unit: { name: 'Единица', control: 'text' },
    series: { name: 'Серий', control: { type: 'range', min: 1, max: 2, step: 1 } },
  },
  render: (a: Args) => (
    <LineChart title={a.title} note={a.note || undefined} unit={a.unit} labels={DAYS} series={NET.slice(0, Number(a.series))} />
  ),
};
