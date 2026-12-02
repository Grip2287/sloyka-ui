import { Timeline, Card, Tag, Text, Button, Stack } from '../../index';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/34 · Лента событий',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'История объекта по порядку: что случилось, кто что сделал и когда. Новые сверху, по дням. '
          + 'Цвет кружка — тон события: авария, предупреждение, успех; серый — действие человека или сведения.',
      },
    },
  },
};

export const Default = {
  name: 'Лента событий',
  render: () => (
    <Card>
      <Stack gap={3}>
        <Text as="title">История КПП-1</Text>
        <Timeline>
          <Timeline.Day>Сегодня</Timeline.Day>
          <Timeline.Event title="Камера 3 не отвечает" time="14:32" dateTime="2026-11-30T14:32" tone="crit">Нет видео 12 минут. Уведомление отправлено дежурному.</Timeline.Event>
          <Timeline.Event title={<><b>А. Смирнова</b> изменила расписание записи</>} time="11:05" icon="user">«Круглосуточно» → «По движению»</Timeline.Event>
          <Timeline.Day>Вчера, 29 ноября</Timeline.Day>
          <Timeline.Event title="Прошивка обновлена до 4.2.1" time="23:40" tone="ok">Все 4 камеры перезапущены без ошибок.</Timeline.Event>
          <Timeline.Event title="Диск заполнен на 85 %" time="09:12" tone="warn" icon="clock"><Tag>Хранилище</Tag>Старые записи будут удаляться раньше срока.</Timeline.Event>
        </Timeline>
        <Button variant="ghost" size="sm">Показать ещё</Button>
      </Stack>
    </Card>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { title: 'Камера 3 не отвечает', text: 'Нет видео 12 минут.', time: '14:32', tone: 'crit' },
  argTypes: {
    title: { name: 'Событие', control: 'text' },
    text: { name: 'Подробности', control: 'text' },
    time: { name: 'Время', control: 'text' },
    tone: { name: 'Тон', control: 'select', options: ['default', 'ok', 'warn', 'crit'] },
  },
  render: (a: Args) => (
    <Card>
      <Timeline>
        <Timeline.Day>Сегодня</Timeline.Day>
        <Timeline.Event title={a.title} time={a.time} tone={a.tone}>{a.text}</Timeline.Event>
        <Timeline.Event title="Объект поставлен на охрану" time="08:00" tone="ok" />
      </Timeline>
    </Card>
  ),
};
