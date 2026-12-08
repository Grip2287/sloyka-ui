import type { ReactElement } from 'react';
import { Field, HiddenField, FileInput, Search, Select, Textarea, Compose, Form, Checkbox, Button, Card, KeyValue } from '../../index';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/02 · Поля ввода',
  tags: ['autodocs', 'ref-base'],
  parameters: { docs: { description: { component: 'Поле с подписью, с ошибкой, поиск, выпадающий список, многострочное, строка сообщения с кнопкой отправки.' } } },
};

export const Default = {
  name: 'Поля ввода',
  render: () => (
    <>
      <div className="g2">
        <Field label="Имя пользователя" placeholder="Введите логин" />
        <Field label="Пароль" type="password" defaultValue="12345" error="Неверный пароль" />
        <Search placeholder="Поиск устройства…" />
        <Select aria-label="Все статусы" options={[{ value: 'all', label: 'Все статусы' }, { value: 'ok', label: 'На связи' }]} />
      </div>
      <Textarea label="Текст оповещения" defaultValue="Внимание. Проверка системы оповещения." hint="До 500 символов" />
      <Compose placeholder="Сообщение в канал «Дежурная смена»…" onSend={() => {}} />
    </>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { label: 'Имя пользователя', placeholder: 'Введите логин', value: '', kind: 'поле', hint: '', error: '' },
  argTypes: {
    label: { name: 'Подпись', control: 'text' },
    placeholder: { name: 'Подсказка внутри', control: 'text' },
    value: { name: 'Значение', control: 'text' },
    kind: { name: 'Тип', control: 'inline-radio', options: ['поле', 'поиск', 'список', 'многострочное'] },
    hint: { name: 'Пояснение под полем', control: 'text' },
    error: { name: 'Текст ошибки', control: 'text' },
  },
  render: (a: Args) => {
    const chrome = { label: a.label || undefined, hint: a.hint || undefined, error: a.error || undefined, 'aria-label': a.label ? undefined : a.placeholder };
    const controls: Record<string, ReactElement> = {
      'поле': <Field key={a.value} {...chrome} placeholder={a.placeholder} defaultValue={a.value} />,
      'поиск': <Search key={a.value} placeholder={a.placeholder} defaultValue={a.value} aria-label={a.label || a.placeholder} />,
      'список': <Select {...chrome} options={[{ value: 'v', label: a.value || a.placeholder }]} />,
      'многострочное': <Textarea key={a.value} {...chrome} placeholder={a.placeholder} defaultValue={a.value} />,
    };
    return <div style={{ maxWidth: 360 }}>{controls[a.kind]}</div>;
  },
};

export const ServerForm = {
  name: 'Серверная форма',
  parameters: { docs: { description: { story: 'Отправка на сервер без JavaScript: скрытые поля (CSRF-токен), multipart для файлов, числа и даты с границами, флажки со значениями. Карточка с id — секция, на которую ведёт ссылка #analytics-details.' } } },
  render: () => (
    <>
      <Form action="/requests" method="post" encType="multipart/form-data">
        <HiddenField name="csrf" value="t0k3n" />
        <div className="g2">
          <Field label="Сумма, ₽" type="number" name="sum" min={0} max={1000000} step="any" defaultValue="1500.50" required />
          <Field label="Дата заявки" type="date" name="day" min="2026-01-01" max="2026-12-31" defaultValue="2026-12-08" required hint="В пределах 2026 года" />
          <Field label="Начало смены" type="datetime-local" name="start" defaultValue="2026-12-08T09:30" />
          <Field label="Количество" type="number" name="count" min={1} max={10} step={1} defaultValue="11" error="Не больше 10" />
        </div>
        <Checkbox name="ids" value="17" defaultChecked>Заявка 17</Checkbox>
        <Checkbox name="ids" value="18">Заявка 18</Checkbox>
        <Button variant="primary" type="submit">Отправить</Button>
      </Form>
      <Card id="analytics-details">
        <Card.Head title="Предложения" subtitle="За декабрь" />
        <KeyValue items={[['Подано', '42'], ['Утверждено', '17']]} />
      </Card>
    </>
  ),
};

export const Files = {
  name: 'Загрузка файла',
  parameters: { docs: { description: { story: 'FileInput — настоящий input type=file: работает без JavaScript, с клавиатуры (Tab, Enter или пробел) и перетаскиванием файла на поле. В форме с файлами нужен encType="multipart/form-data".' } } },
  render: () => (
    <Form action="/upload" method="post" encType="multipart/form-data">
      <FileInput label="Договор" name="contract" accept=".pdf,.docx" hint="PDF или DOCX, до 10 МБ" required />
      <FileInput label="Фото объекта" name="photos" accept="image/*" multiple />
      <FileInput label="Скан паспорта" name="scan" error="Файл больше 10 МБ" />
      <FileInput label="Архив" name="archive" disabled hint="Загрузка закрыта" />
      <Button variant="primary" type="submit">Загрузить</Button>
    </Form>
  ),
};
