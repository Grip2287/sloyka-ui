import { forwardRef, type MouseEventHandler, type PointerEventHandler, type ReactNode, type UIEventHandler } from 'react';
import { defineMeta, pick, warnOnce } from '../../src/core';

const SECTION_ROLES = ['region', 'log'] as const;

export interface SectionProps {
  /** Якорь для ссылок вида #id. */
  id?: string;
  /** Доступное имя раздела. */
  label?: string;
  /** Или id видимого заголовка, который называет раздел. */
  'aria-labelledby'?: string;
  /** region — обычный раздел; log — журнал, в который дописываются записи (скринридер читает новые). */
  role?: (typeof SECTION_ROLES)[number];
  /** Раздел получает фокус с клавиатуры (tabindex=0): например, прокручиваемый журнал. */
  focusable?: boolean;
  /** Значение атрибута data-measure: по нему приложение выбирает оформление содержимого. */
  measure?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  onPointerDown?: PointerEventHandler<HTMLElement>;
  onPointerMove?: PointerEventHandler<HTMLElement>;
  onPointerUp?: PointerEventHandler<HTMLElement>;
  onPointerLeave?: PointerEventHandler<HTMLElement>;
  onScroll?: UIEventHandler<HTMLElement>;
  children?: ReactNode;
}

/** Именованный раздел страницы: настоящий section с доступным именем. Отдаёт элемент через ref. */
export const Section = defineMeta(forwardRef<HTMLElement, SectionProps>(function Section(p, ref) {
  if (!p.label && !p['aria-labelledby']) warnOnce('Section', 'name', 'нужен label или aria-labelledby: без имени раздел не виден скринридеру');
  const role = pick('Section', 'role', p.role, SECTION_ROLES, 'region');
  return (
    <section ref={ref} className="sl-section" id={p.id} aria-label={p.label} aria-labelledby={p['aria-labelledby']}
      role={role === 'log' ? 'log' : undefined} tabIndex={p.focusable ? 0 : undefined} data-measure={p.measure}
      onClick={p.onClick} onPointerDown={p.onPointerDown} onPointerMove={p.onPointerMove} onPointerUp={p.onPointerUp}
      onPointerLeave={p.onPointerLeave} onScroll={p.onScroll}>
      {p.children}
    </section>
  );
}), {
  n: '15', group: 'Заголовок страницы и панель фильтров', name: 'Section', allowed: 'any',
  props: {
    id: { type: 'string' }, label: { type: 'string' }, 'aria-labelledby': { type: 'string' },
    role: { type: 'enum', options: SECTION_ROLES, default: 'region' }, focusable: { type: 'boolean' }, measure: { type: 'string' },
    onClick: { type: 'function' }, onPointerDown: { type: 'function' }, onPointerMove: { type: 'function' },
    onPointerUp: { type: 'function' }, onPointerLeave: { type: 'function' }, onScroll: { type: 'function' },
    ref: { type: 'Ref<HTMLElement>' },
  },
});
