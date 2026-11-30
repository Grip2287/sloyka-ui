import { FileList, Button } from '../../react';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/33 · Список файлов',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Файлы после выбора в `Dropzone`: в очереди, загружается (полоса и проценты), загружен, не загрузился (кнопка «Повторить»). '
          + 'Кнопки появляются, если переданы обработчики `onCancel`, `onRetry`, `onRemove`.',
      },
    },
  },
};

const noop = () => {};

export const Default = {
  name: 'Список файлов',
  render: () => (
    <FileList summary={<><b>4 файла</b> · 186 МБ</>} action={<Button variant="ghost" size="sm">Очистить готовые</Button>}>
      <FileList.Item name="Акт приёмки КПП-1.pdf" size="2,4 МБ" status="done" onRemove={noop} />
      <FileList.Item name="Запись камеры 3 — 26.11.2026.mp4" size="162 МБ" status="uploading" progress={52} note="осталось ~20 с" onCancel={noop} />
      <FileList.Item name="Список сотрудников.xlsx" status="error" error="Не загрузился: связь прервалась" onRetry={noop} onRemove={noop} />
      <FileList.Item name="план-этажа.jpg" size="1,1 МБ" onRemove={noop} />
    </FileList>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { name: 'Запись камеры 3.mp4', size: '162 МБ', status: 'uploading', progress: 52, error: 'Связь прервалась' },
  argTypes: {
    name: { name: 'Имя файла', control: 'text' },
    size: { name: 'Размер', control: 'text' },
    status: { name: 'Состояние', control: 'select', options: ['queued', 'uploading', 'done', 'error'] },
    progress: { name: 'Загружено, %', control: { type: 'range', min: 0, max: 100 } },
    error: { name: 'Текст ошибки', control: 'text' },
  },
  render: (a: Args) => (
    <FileList>
      <FileList.Item name={a.name} size={a.size} status={a.status} progress={a.progress} error={a.error} onCancel={noop} onRetry={noop} onRemove={noop} />
    </FileList>
  ),
};
