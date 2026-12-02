'use client';
import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import type { SloykaMarked } from '../../src/core';
import { defineMeta, checkChildren, renderLink, type LinkLike } from '../../src/core';
import { Icon } from '../icon/Icon';
import { BrandView, type Brand } from '../topbar/Topbar';

export interface HeaderLink {
  label: string;
  href: string;
  /** Текущий раздел — подсвечен, aria-current="page". */
  current?: boolean;
}

export interface HeaderProps {
  brand: Brand;
  /** Куда ведёт знак. По умолчанию «/». */
  brandHref?: string;
  /** Разделы сайта. На телефоне прячутся под кнопку «Меню». */
  links?: HeaderLink[];
  /** Ссылка роутера (next/link и т. п.). */
  linkAs?: LinkLike;
  /** Действия справа: кнопки, ThemeToggle, Menu. */
  children?: ReactNode;
}

/** id списка разделов: на него указывает кнопка меню (aria-controls). Шапка на странице одна. */
const NAV_ID = 'sl-header-nav';

function HeaderImpl({ brand, brandHref = '/', links, linkAs, children }: HeaderProps) {
  checkChildren(HeaderImpl as unknown as SloykaMarked, children);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const hasLinks = Boolean(links?.length);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open]')) return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sl-header" data-open={open ? '' : undefined}>
      <div className="sl-header__in">
        {renderLink({ href: brandHref, linkAs, className: 'sl-header__brand', children: <BrandView {...brand} /> })}
        {hasLinks && (
          // Щелчок по разделу закрывает меню телефона (переход по ссылке).
          <nav className="sl-header__nav" id={NAV_ID} aria-label="Основное меню"
            onClick={(e) => { if ((e.target as Element).closest('a')) setOpen(false); }}>
            {links!.map((l) => (
              <Fragment key={l.href}>
                {renderLink({ href: l.href, linkAs, className: 'sl-header__link', aria: l.current ? { 'aria-current': 'page' } : undefined, children: l.label })}
              </Fragment>
            ))}
          </nav>
        )}
        <div className="sl-header__end">
          {children}
          {hasLinks && (
            <button ref={toggleRef} type="button" className="sl-btn sl-btn--icon sl-btn--ghost sl-header__toggle"
              aria-label="Меню" aria-expanded={open} aria-controls={NAV_ID} onClick={() => setOpen((v) => !v)}>
              <Icon name="menu" /><Icon name="x" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
export const Header = defineMeta(HeaderImpl, {
  n: '35', group: 'Шапка и подвал', name: 'Header', allowed: ['Button', 'ButtonGroup', 'ThemeToggle', 'Menu'],
  props: {
    brand: { type: '{ mark, name }', required: true },
    brandHref: { type: 'string', default: '/' },
    links: { type: '{ label, href, current? }[]' },
    linkAs: { type: 'LinkLike' },
  },
});
