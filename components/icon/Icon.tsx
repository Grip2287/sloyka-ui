import type { ReactElement } from 'react';
import { defineMeta } from '../../src/core';

// Иконки Sloyka: сетка 16×16, линия 1.5, currentColor. Первые 41 перенесены из 0.1.x без изменений.
export const ICON_PATHS = {
  search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>',
  'chevron-down': '<path d="M4 6l4 4 4-4"/>',
  'chevron-up': '<path d="M4 10l4-4 4 4"/>',
  'chevron-right': '<path d="M6 4l4 4-4 4"/>',
  plus: '<path d="M8 3v10M3 8h10"/>',
  minus: '<path d="M3 8h10"/>',
  x: '<path d="M4 4l8 8M12 4l-8 8"/>',
  'arrow-left': '<path d="M13 8H3M7 4L3 8l4 4"/>',
  'arrow-right': '<path d="M3 8h10M9 4l4 4-4 4"/>',
  refresh: '<path d="M13 5.5A5.5 5.5 0 1 0 13.5 9"/><path d="M13.5 2.5v3h-3"/>',
  moon: '<path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5z"/>',
  sun: '<circle cx="8" cy="8" r="2.8"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1"/>',
  power: '<path d="M8 2v6"/><path d="M4.6 4.4a5 5 0 1 0 6.8 0"/>',
  user: '<circle cx="8" cy="5.5" r="2.5"/><path d="M3 13.5c.6-2.6 2.6-3.8 5-3.8s4.4 1.2 5 3.8"/>',
  users: '<circle cx="6" cy="5.8" r="2.2"/><path d="M2 13c.5-2.3 2-3.5 4-3.5s3.5 1.2 4 3.5"/><path d="M10.5 3.8a2 2 0 0 1 0 4M12 9.8c1.2.4 1.8 1.4 2 3"/>',
  layers: '<path d="M8 2l6 3-6 3-6-3z"/><path d="M2 8l6 3 6-3"/><path d="M2 11l6 3 6-3"/>',
  map: '<path d="M2 4l4-1.5 4 1.5 4-1.5v9.5L10 13.5 6 12l-4 1.5z"/><path d="M6 2.5V12M10 4v9.5"/>',
  panel: '<rect x="2" y="2.5" width="12" height="11" rx="2"/><path d="M6.5 2.5v11"/>',
  chat: '<path d="M2.5 3.5h11v7.5H7l-3 2.5V11H2.5z"/>',
  edit: '<path d="M10.5 2.5l3 3L6 13H3v-3z"/><path d="M9 4l3 3"/>',
  grid: '<rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/>',
  filter: '<path d="M2.5 4h11M4.5 8h7M6.5 12h3"/>',
  bell: '<path d="M4 11V7.2a4 4 0 0 1 8 0V11l1 1.5H3z"/><path d="M6.5 14.2h3"/>',
  shield: '<path d="M8 1.8l5 2v3.9c0 3-2.1 5-5 6.3-2.9-1.3-5-3.3-5-6.3V3.8z"/>',
  plug: '<path d="M6 1.8v3M10 1.8v3"/><path d="M4.5 4.8h7v2.7a3.5 3.5 0 0 1-7 0z"/><path d="M8 11v3.2"/>',
  server: '<rect x="2.5" y="2.5" width="11" height="4.5" rx="1.2"/><rect x="2.5" y="9" width="11" height="4.5" rx="1.2"/><path d="M5 4.8h.1M5 11.3h.1"/>',
  journal: '<rect x="3" y="2" width="10" height="12" rx="1.5"/><path d="M5.5 5.5h5M5.5 8h5M5.5 10.5h3"/>',
  login: '<path d="M9.5 2.5h2.5a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H9.5"/><path d="M2.5 8h7M7 5.5L9.5 8 7 10.5"/>',
  pulse: '<path d="M1.5 8.5h3l1.5-4 3 8 1.5-4h4"/>',
  help: '<circle cx="8" cy="8" r="6"/><path d="M6.3 6.3a1.8 1.8 0 0 1 3.5.6c0 1.3-1.8 1.5-1.8 2.7M8 11.6v.1"/>',
  check: '<path d="M3 8.5l3 3 7-7"/>',
  alert: '<path d="M8 2.3l6 10.7H2z"/><path d="M8 6.5v3M8 11.3v.1"/>',
  info: '<circle cx="8" cy="8" r="6"/><path d="M8 7.3v4M8 4.9v.1"/>',
  upload: '<path d="M8 10.5V2.5M5 5.5l3-3 3 3"/><path d="M2.5 10.5v2a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-2"/>',
  maximize: '<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10"/>',
  menu: '<path d="M2.5 4h11M2.5 8h11M2.5 12h11"/>',
  key: '<circle cx="5.5" cy="10.5" r="2.7"/><path d="M7.4 8.6L13 3M11 5l1.7 1.7"/>',
  target: '<circle cx="8" cy="8" r="5"/><circle cx="8" cy="8" r="1.3"/>',
  wrench: '<path d="M10.5 2.5a3 3 0 0 0-2.8 4.1L2.8 11.5a1.2 1.2 0 0 0 1.7 1.7l4.9-4.9a3 3 0 0 0 4.1-2.8l-1.9 1.9-1.8-.3-.3-1.8z"/>',
  camera: '<rect x="2" y="4.5" width="8.5" height="7" rx="1.5"/><path d="M10.5 7l3.5-2v6l-3.5-2"/>',
  phone: '<path d="M3.5 2.5H6l1 3-1.5 1a7 7 0 0 0 3.5 3.5l1-1.5 3 1V12a1 1 0 0 1-1 1A10.5 10.5 0 0 1 2.5 3.5a1 1 0 0 1 1-1z"/>',
  'chevron-left': '<path d="M10 4l-4 4 4 4"/>',
  home: '<path d="M2.5 7.5L8 3l5.5 4.5M4 6.5V13h8V6.5"/>',
  calendar: '<rect x="2.5" y="3.5" width="11" height="10" rx="2"/><path d="M2.5 7h11M5.5 2v3M10.5 2v3"/>',
  clock: '<circle cx="8" cy="8" r="5.5"/><path d="M8 4.5v3.7l2.5 1.5"/>',
  copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5v-2a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2"/>',
  eye: '<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8z"/><circle cx="8" cy="8" r="2"/>',
  'eye-off': '<path d="M6.3 3.8A6.6 6.6 0 0 1 8 3.5c4 0 6.5 4.5 6.5 4.5a11 11 0 0 1-1.6 2.1M4.2 4.9A11 11 0 0 0 1.5 8S4 12.5 8 12.5a6.4 6.4 0 0 0 3-.7"/><path d="M6.6 6.6a2 2 0 0 0 2.8 2.8M2.5 2.5l11 11"/>',
  trash: '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5"/>',
  file: '<path d="M4 1.8h5l3 3v9.4H4z"/><path d="M9 1.8v3h3"/>',
  // 2.x — новые иконки в той же сетке.
  download: '<path d="M8 2.5v8M5 7.5l3 3 3-3"/><path d="M2.5 10.5v2a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-2"/>',
  save: '<path d="M2.5 3.5a1 1 0 0 1 1-1h7.5l2.5 2.5v8a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z"/><path d="M5 2.5v3h5v-3M5 13.5v-4h6v4"/>',
  share: '<circle cx="4" cy="8" r="1.8"/><circle cx="12" cy="3.8" r="1.8"/><circle cx="12" cy="12.2" r="1.8"/><path d="M5.6 7.1l4.8-2.4M5.6 8.9l4.8 2.4"/>',
  send: '<path d="M14 2L7 9"/><path d="M14 2l-4.5 12L7 9 2 6.5z"/>',
  printer: '<path d="M4.5 6V2.5h7V6"/><rect x="2" y="6" width="12" height="5.5" rx="1.3"/><path d="M4.5 9.5h7v4h-7z"/>',
  undo: '<path d="M3 6.5h7a3.5 3.5 0 0 1 0 7H6"/><path d="M5.5 4L3 6.5 5.5 9"/>',
  link: '<path d="M6.8 9.2a2.8 2.8 0 0 0 4 0l2-2a2.8 2.8 0 0 0-4-4l-.9.9"/><path d="M9.2 6.8a2.8 2.8 0 0 0-4 0l-2 2a2.8 2.8 0 0 0 4 4l.9-.9"/>',
  'external-link': '<path d="M9.5 2.5h4v4M13.5 2.5l-6 6"/><path d="M11.5 9.5v3a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3"/>',
  logout: '<path d="M6.5 2.5H4a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 4 13.5h2.5"/><path d="M6.5 8h7M11 5.5L13.5 8 11 10.5"/>',
  more: '<path d="M3.5 8h.1M8 8h.1M12.5 8h.1" stroke-width="2.2"/>',
  'more-vertical': '<path d="M8 3.5v.1M8 8v.1M8 12.5v.1" stroke-width="2.2"/>',
  'arrow-up': '<path d="M8 13V3M4 7l4-4 4 4"/>',
  'arrow-down': '<path d="M8 3v10M4 9l4 4 4-4"/>',
  sort: '<path d="M5 13V3M2.5 5.5L5 3l2.5 2.5M11 3v10M8.5 10.5L11 13l2.5-2.5"/>',
  list: '<path d="M6 4h7.5M6 8h7.5M6 12h7.5M2.5 4h.1M2.5 8h.1M2.5 12h.1"/>',
  settings: '<path d="M6.9 3.4L7.2 1.9L8.8 1.9L9.1 3.4L10.5 4.0L11.8 3.1L12.9 4.2L12.0 5.5L12.6 6.9L14.1 7.2L14.1 8.8L12.6 9.1L12.0 10.5L12.9 11.8L11.8 12.9L10.5 12.0L9.1 12.6L8.8 14.1L7.2 14.1L6.9 12.6L5.5 12.0L4.2 12.9L3.1 11.8L4.0 10.5L3.4 9.1L1.9 8.8L1.9 7.2L3.4 6.9L4.0 5.5L3.1 4.2L4.2 3.1L5.5 4.0z"/><circle cx="8" cy="8" r="2"/>',
  sliders: '<path d="M2.5 4.5h6M11.5 4.5h2M2.5 11.5h2M7.5 11.5h6"/><circle cx="10" cy="4.5" r="1.5"/><circle cx="6" cy="11.5" r="1.5"/>',
  lock: '<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>',
  unlock: '<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 4.9-.7"/>',
  'check-circle': '<circle cx="8" cy="8" r="6"/><path d="M5.3 8.2l1.8 1.8 3.6-3.6"/>',
  'x-circle': '<circle cx="8" cy="8" r="6"/><path d="M6 6l4 4M10 6l-4 4"/>',
  star: '<path d="M8.0 2.4L9.5 6.3L13.7 6.5L10.5 9.2L11.5 13.3L8.0 11.0L4.5 13.3L5.5 9.2L2.3 6.5L6.5 6.3z"/>',
  bookmark: '<path d="M4 2.5h8V14l-4-3-4 3z"/>',
  tag: '<path d="M2.5 2.5h5l6 6-5 5-6-6z"/><path d="M5.3 5.3h.1"/>',
  folder: '<path d="M2 4a1 1 0 0 1 1-1h3.5L8 4.5h5a1 1 0 0 1 1 1V12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z"/>',
  image: '<rect x="2" y="2.5" width="12" height="11" rx="1.5"/><circle cx="5.8" cy="6" r="1.2"/><path d="M2.5 12l3.5-3.5 2.5 2.5 2-2 3 3"/>',
  mail: '<rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2.5 4.5L8 8.5l5.5-4"/>',
  chart: '<path d="M2.5 13.5h11"/><path d="M4.5 11V8M8 11V4M11.5 11V6.5"/>',
  database: '<ellipse cx="8" cy="4" rx="5" ry="1.8"/><path d="M3 4v8c0 1 2.2 1.8 5 1.8s5-.8 5-1.8V4M3 8c0 1 2.2 1.8 5 1.8s5-.8 5-1.8"/>',
  cloud: '<path d="M4.5 12.5a3 3 0 0 1-.4-6 4 4 0 0 1 7.7-.6 3.3 3.3 0 0 1-.3 6.6z"/>',
  play: '<path d="M4.5 2.8v10.4L13 8z"/>',
  pause: '<path d="M5.5 3v10M10.5 3v10"/>',
  stop: '<rect x="3.5" y="3.5" width="9" height="9" rx="1.5"/>',
  'video-off': '<path d="M10.5 7l3.5-2v6l-3.5-2"/><path d="M6 4.5h3a1.5 1.5 0 0 1 1.5 1.5v3M10.2 11a1.5 1.5 0 0 1-1.2.5H3.5A1.5 1.5 0 0 1 2 10V6a1.5 1.5 0 0 1 1-1.4"/><path d="M1.8 1.8l12.4 12.4"/>',
  mic: '<rect x="6" y="2" width="4" height="7.5" rx="2"/><path d="M3.5 8a4.5 4.5 0 0 0 9 0M8 12.5V14"/>',
  volume: '<path d="M2.5 6H5l3.5-3v10L5 10H2.5z"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5M12.8 3.8a6 6 0 0 1 0 8.4"/>',
  'volume-off': '<path d="M2.5 6H5l3.5-3v10L5 10H2.5z"/><path d="M11 6.2l3 3.6M14 6.2l-3 3.6"/>',
  monitor: '<rect x="2" y="2.5" width="12" height="8.5" rx="1.5"/><path d="M6 14h4M8 11v3"/>',
  mobile: '<rect x="4.5" y="1.8" width="7" height="12.4" rx="1.5"/><path d="M7.3 11.8h1.4"/>',
  cpu: '<rect x="4" y="4" width="8" height="8" rx="1.2"/><path d="M6.5 6.5h3v3h-3zM6 1.8V4M10 1.8V4M6 12v2.2M10 12v2.2M1.8 6H4M1.8 10H4M12 6h2.2M12 10h2.2"/>',
  wifi: '<path d="M2 6.5a8.5 8.5 0 0 1 12 0M4.2 8.8a5.4 5.4 0 0 1 7.6 0M6.4 11a2.3 2.3 0 0 1 3.2 0"/><path d="M8 13.2h.1"/>',
  'wifi-off': '<path d="M2 6.5a8.5 8.5 0 0 1 3-1.9M8.4 4a8.5 8.5 0 0 1 5.6 2.5M4.2 8.8a5.4 5.4 0 0 1 2.5-1.4M10.4 7.9a5.4 5.4 0 0 1 1.4.9M6.4 11a2.3 2.3 0 0 1 3.2 0"/><path d="M8 13.2h.1M2.5 2.5l11 11"/>',
  battery: '<rect x="1.8" y="5" width="11" height="6" rx="1.3"/><path d="M14.3 7v2M4 7.3v1.4M6.3 7.3v1.4"/>',
  zap: '<path d="M9 1.8L3.5 9H8l-1 5.2L12.5 7H8z"/>',
  thermometer: '<path d="M6.5 9.3V3.5a1.5 1.5 0 0 1 3 0v5.8a2.8 2.8 0 1 1-3 0z"/><path d="M8 7v4"/>',
  pin: '<path d="M8 14s4.5-4.1 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.9 8 14 8 14z"/><circle cx="8" cy="6.5" r="1.6"/>',
  globe: '<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.7 1.7 2.5 3.7 2.5 6S9.7 12.3 8 14C6.3 12.3 5.5 10.3 5.5 8S6.3 3.7 8 2z"/>',
  building: '<path d="M3 14V2.5h6.5V14M9.5 6H13v8M1.8 14h12.4"/><path d="M5.3 5h1.9M5.3 7.8h1.9M5.3 10.6h1.9"/>',
  door: '<path d="M3.5 14V2.5H11V14M1.8 14h12.4"/><path d="M8.6 8.3h.1"/>',
  car: '<path d="M2.5 11V8.3l1.4-3.4a1 1 0 0 1 .9-.6h6.4a1 1 0 0 1 .9.6l1.4 3.4V11z"/><path d="M2.5 8.3h11M4 11v1.7M12 11v1.7"/><path d="M5 9.8h.1M11 9.8h.1"/>',
} as const;

export type IconName = keyof typeof ICON_PATHS;

export interface IconProps {
  name: IconName;
  size?: 16 | 20;
}

function IconImpl({ name, size = 16 }: IconProps): ReactElement {
  return <IconSvg name={name} size={size} />;
}

/**
 * Внутренняя деталь для компонентов Sloyka (не экспортируется из пакета):
 * та же иконка с дополнительным классом оформления, например `sl-ic--lg` в LinkCard.
 */
export function IconSvg({ name, size = 16, variant }: IconProps & { variant?: 'lg' }): ReactElement {
  return (
    <svg
      className={variant ? `sl-ic sl-ic--${variant}` : 'sl-ic'}
      viewBox="0 0 16 16"
      aria-hidden="true"
      {...(size === 20 ? { width: 20, height: 20, style: { width: 20, height: 20 } } : {})}
      // Статичные пути из ICON_PATHS, пользовательский ввод сюда не попадает.
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] ?? '' }}
    />
  );
}

export const Icon = defineMeta(IconImpl, {
  n: '00', group: 'Основа', name: 'Icon', allowed: 'none',
  props: {
    name: { type: 'enum', options: Object.keys(ICON_PATHS), required: true, description: 'Имя иконки из набора Sloyka' },
    size: { type: 'enum', options: ['16', '20'], default: '16' },
  },
});
