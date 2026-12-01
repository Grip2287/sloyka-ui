import { useState } from 'react';
import { Icon, Search, type IconName } from '../react';
import { ICON_PATHS } from '../react/icons';

export default {
  title: 'Основа/Иконки',
  parameters: {
    docs: {
      description: {
        component: 'Все иконки Sloyka: сетка 16×16, линия 1,5, цвет — от текста (currentColor). '
          + 'В React — `<Icon name="download" />` или проп `icon` у кнопок, меню и карточек; в нативной вёрстке — та же разметка `<svg class="sl-ic">` (см. native/icon.html).',
      },
    },
  },
};

const NAMES = Object.keys(ICON_PATHS) as IconName[];

function Gallery({ size }: { size?: 16 | 20 }) {
  const [q, setQ] = useState('');
  const shown = NAMES.filter((n) => n.includes(q.trim().toLowerCase()));
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ maxWidth: 320 }}>
        <Search placeholder="Найти иконку по имени" aria-label="Найти иконку по имени" value={q} onChange={setQ} />
      </div>
      <div style={{ fontSize: 'var(--sl-fs-small)', color: 'var(--sl-text-2)' }}>Показано {shown.length} из {NAMES.length}</div>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))', gap: 8 }}>
        {shown.map((n) => (
          <li key={n} style={{ display: 'grid', justifyItems: 'center', gap: 8, padding: '14px 4px 10px', background: 'var(--sl-surface)', border: '1px solid var(--sl-border-soft)', borderRadius: 'var(--sl-r-md)' }}>
            <Icon name={n} size={size} />
            <code style={{ fontSize: 11, color: 'var(--sl-text-2)', overflowWrap: 'anywhere', textAlign: 'center' }}>{n}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const All = { name: 'Все иконки', render: () => <Gallery /> };
export const Large = { name: 'Размер 20', render: () => <Gallery size={20} /> };
