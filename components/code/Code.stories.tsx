import { CodeBlock, Secret, Command, Stack } from '../../index';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/32 · Код и секреты',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component: 'Блок кода с номерами строк и кнопкой «Копировать»; секрет (ключ API, токен) — скрыт точками, «глаз» показывает; '
          + 'команда для терминала в одну строку. После копирования кнопка на 1,5 с показывает «Скопировано».',
      },
    },
  },
};

const CONFIG = '# подключение камер КПП-1\nserver: "rtsp://10.0.4.12:554"\nretention_days: 30\nrecord: "motion"';

export const Default = {
  name: 'Код и секреты',
  render: () => (
    <Stack gap={4}>
      <CodeBlock title="config.yaml" code={CONFIG} />
      <Secret label="API-ключ" value="demo-key-7Hc2-Qx9L-m4Rt-8Wv1" />
      <Command command="npm install sloyka" />
    </Stack>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { title: 'config.yaml', code: CONFIG, lineNumbers: true, command: 'npm install sloyka' },
  argTypes: {
    title: { name: 'Имя файла', control: 'text' },
    code: { name: 'Код', control: 'text' },
    lineNumbers: { name: 'Номера строк', control: 'boolean' },
    command: { name: 'Команда', control: 'text' },
  },
  render: (a: Args) => (
    <Stack gap={4}>
      <CodeBlock title={a.title} code={a.code} lineNumbers={a.lineNumbers} />
      <Command command={a.command} />
    </Stack>
  ),
};
