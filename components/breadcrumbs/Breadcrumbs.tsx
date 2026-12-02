'use client';
import { useState } from 'react';
import { defineMeta, cx, renderLink, type LinkLike } from '../../src/core';
import { Icon, type IconName } from '../icon/Icon';

export interface Crumb {
  label: string;
  /** Без href — текущая страница (последний пункт). */
  href?: string;
  icon?: IconName;
}

export interface BreadcrumbsProps {
  items: Crumb[];
  /** Ссылка роутера (next/link и т. п.). */
  linkAs?: LinkLike;
}

export const Breadcrumbs = defineMeta(function Breadcrumbs({ items, linkAs }: BreadcrumbsProps) {
  const [open, setOpen] = useState(false);
  // Длинный путь: на узком экране всё между первым и двумя последними прячется за «…».
  const fold = items.length > 3;
  const mid = (i: number) => fold && i > 0 && i < items.length - 2;
  const hidden = items.filter((_, i) => mid(i)).map((c) => c.label);
  return (
    <nav className={cx('sl-crumbs', open && 'is-open')} aria-label="Вы здесь">
      <ol>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          const inner = <>{c.icon && <Icon name={c.icon} />}{c.label}</>;
          return (
            <li key={i} className={mid(i) ? 'sl-crumbs__mid' : undefined}>
              {last || !c.href ? <span aria-current={last ? 'page' : undefined}>{inner}</span> : renderLink({ href: c.href, linkAs, children: inner })}
            </li>
          );
        }).flatMap((li, i) => (fold && i === 1
          ? [<li key="more" className="sl-crumbs__more"><button type="button" aria-label={`Показать весь путь: ${hidden.join(', ')}`} onClick={() => setOpen(true)}>…</button></li>, li]
          : [li]))}
      </ol>
    </nav>
  );
}, {
  n: '28', group: 'Навигация по страницам', name: 'Breadcrumbs', allowed: 'none',
  props: { items: { type: '{ label: string; href?: string; icon?: IconName }[]', required: true }, linkAs: { type: 'component' } },
});
