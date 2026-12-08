import type { ReactNode } from 'react';
import { Nav, type IconName } from '../../index';
import { DemoNav } from '../../.storybook/nav-data';

type Args = Record<string, any>;

export default {
  title: 'Компоненты/24 · Боковое меню: полное и рейл',
  tags: ['autodocs', 'progressive', 'ref-base'],
  parameters: { docs: { description: { component: 'Одно и то же меню. Слева полное (широкие экраны), справа узкий рейл с иконками и подписями (планшет). На телефоне выезжает по кнопке — см. отдельные скриншоты shell-*.' } }, progressiveText: ['Пользователи', 'Устройства'] },
};

/** Скругление рамки примера: в приложении меню прижато к краю страницы. */
const Frame = ({ children }: { children: ReactNode }) => <div style={{ display: 'flex', borderRadius: 'var(--sl-r-lg)', overflow: 'hidden' }}>{children}</div>;

export const Default = {
  name: 'Боковое меню: полное и рейл',
  render: () => (
    <div className="row" style={{ alignItems: 'stretch', gap: 16 }}>
      <Frame><DemoNav /></Frame>
      <Frame><DemoNav rail /></Frame>
    </div>
  ),
};

export const Playground = {
  name: 'Песочница',
  args: { mode: 'полное', items: 'Управление\nusers: Пользователи\nlogin: Журнал входов\nИнтеграции\nplug: Устройства\nmap: Карты\npulse: Логи системы | 3', current: 'Устройства' },
  argTypes: {
    mode: { name: 'Вид меню', control: 'inline-radio', options: ['полное', 'рейл'] },
    items: { name: 'Строки: раздел, или «иконка: пункт | счётчик»', control: 'text' },
    current: { name: 'Текущий пункт', control: 'text' },
  },
  render: (a: Args) => (
    <Frame>
      <Nav rail={a.mode === 'рейл'} current={a.current}>
        {String(a.items).split('\n').filter(Boolean).map((r, i) => {
          if (!r.includes(':')) return <Nav.Section key={i} title={r.trim()} />;
          const icon = r.slice(0, r.indexOf(':')).trim() as IconName;
          const [label, n] = r.slice(r.indexOf(':') + 1).split('|').map((s) => s.trim());
          return <Nav.Item key={i} id={label} icon={icon} href="#" count={n || undefined}>{label}</Nav.Item>;
        })}
      </Nav>
    </Frame>
  ),
};

const GroupedNav = ({ rail }: { rail?: boolean }) => (
  <Nav rail={rail} current="/roles">
    <Nav.Item href="/" icon="grid">Объекты</Nav.Item>
    <Nav.Item href="/journal" icon="journal" count={3}>Журнал</Nav.Item>
    <Nav.Group title="Настройки" icon="settings">
      <Nav.Item href="/users" icon="users">Пользователи</Nav.Item>
      <Nav.Item href="/roles" icon="shield">Роли</Nav.Item>
    </Nav.Group>
    <Nav.Group title="Отчёты" icon="chart">
      <Nav.Item href="/reports/day" icon="calendar">За день</Nav.Item>
      <Nav.Item href="/reports/month" icon="chart">За месяц</Nav.Item>
    </Nav.Group>
  </Nav>
);

export const Groups = {
  name: 'Сворачиваемые группы',
  parameters: { docs: { description: { story: 'Nav.Group — группа пунктов, которая сворачивается по щелчку или Enter. Работает без JavaScript (details). Группа с текущим пунктом раскрыта сама; defaultOpen раскрывает остальные. На телефоне заголовок группы не закрывает меню, выбор пункта — закрывает.' } } },
  render: () => (
    <div className="row" style={{ alignItems: 'stretch', gap: 16 }}>
      <Frame><GroupedNav /></Frame>
      <Frame><GroupedNav rail /></Frame>
    </div>
  ),
};

const LongNav = ({ rail }: { rail?: boolean }) => (
  <Nav rail={rail} current="/access">
    <Nav.Item href="/" icon="grid">Объекты</Nav.Item>
    <Nav.Item href="/devices" icon="plug" count={12}>Подключённые устройства</Nav.Item>
    <Nav.Section title="Администрирование системы" />
    <Nav.Group title="Настройки безопасности" icon="settings">
      <Nav.Item href="/access" icon="shield">Права доступа пользователей</Nav.Item>
      <Nav.Item href="/log" icon="login">Журнал входов в систему</Nav.Item>
    </Nav.Group>
  </Nav>
);

export const LongLabels = {
  name: 'Длинные подписи',
  parameters: { docs: { description: { story: 'В рейле (планшет) подпись в одну строку: что не помещается, обрезается многоточием. Так же обрезается текст любого компонента внутри меню — ничего не выходит за край.' } } },
  render: () => (
    <div className="row" style={{ alignItems: 'stretch', gap: 16 }}>
      <Frame><LongNav /></Frame>
      <Frame><LongNav rail /></Frame>
    </div>
  ),
};
