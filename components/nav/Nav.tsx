'use client';
import { Children, createContext, isValidElement, useContext, type ReactNode } from 'react';
import type { SloykaMarked } from '../../src/core';
import { defineMeta, cx, checkChildren, renderLink, type LinkLike } from '../../src/core';
import { Icon, type IconName } from '../icon/Icon';
import { Count } from '../tag/Tag';
import { ShellContext } from '../shell/context';

const CurrentContext = createContext<string | undefined>(undefined);

export interface NavProps {
  /** Текущий пункт: его href или id. Совпавший пункт получает aria-current="page". */
  current?: string;
  /** Узкий вид «рейл»: иконка и подпись столбиком. */
  rail?: boolean;
  'aria-label'?: string;
  /** id меню. Внутри Shell по умолчанию «sl-nav»: на него ведёт кнопка меню телефона (и без JS). Вне Shell id нет. */
  id?: string;
  children?: ReactNode;
}

function NavImpl({ current, rail, 'aria-label': label, id, children }: NavProps) {
  checkChildren(NavImpl as unknown as SloykaMarked, children);
  const shell = useContext(ShellContext);
  return (
    <nav
      className={cx('sl-nav', rail && 'sl-nav--rail', shell && 'sl-shell__nav')} id={id ?? shell?.navId}
      aria-label={label ?? 'Разделы'}
      // Выбор пункта закрывает меню телефона (делегирование: пункт может быть ссылкой роутера).
      onClick={shell ? (e) => { if (shell.open && (e.target as Element).closest('.sl-nav__item')) shell.close(); } : undefined}
    >
      <CurrentContext.Provider value={current}>{children}</CurrentContext.Provider>
    </nav>
  );
}
const NavBase = defineMeta(NavImpl, {
  n: '24', group: 'Боковое меню: полное и рейл', name: 'Nav', allowed: ['Nav.Section', 'Nav.Item', 'Nav.Group'],
  props: { current: { type: 'string' }, rail: { type: 'boolean' }, 'aria-label': { type: 'string', default: 'Разделы' }, id: { type: 'string' } },
});

export interface NavSectionProps {
  title: string;
}
function NavSectionImpl({ title }: NavSectionProps) {
  return <div className="sl-nav__section sl-caps">{title}</div>;
}
const NavSection = defineMeta(NavSectionImpl, {
  n: '24', group: 'Боковое меню: полное и рейл', name: 'Nav.Section', allowed: 'none',
  props: { title: { type: 'string', required: true } },
});

export interface NavItemProps {
  icon: IconName;
  href: string;
  /** Идентификатор для сравнения с `current`, если href совпадать не должен. Атрибутом не выводится. */
  id?: string;
  linkAs?: LinkLike;
  /** Число справа от подписи (например, непрочитанное). */
  count?: number | string;
  /** Подпись пункта. */
  children?: ReactNode;
}
function NavItemImpl({ icon, href, id, linkAs, count, children }: NavItemProps) {
  checkChildren(NavItemImpl as unknown as SloykaMarked, children);
  const current = useContext(CurrentContext);
  const isCurrent = current !== undefined && (current === href || current === id);
  return <>{renderLink({
    href, linkAs, className: 'sl-nav__item',
    aria: { 'aria-current': isCurrent ? 'page' : undefined },
    children: (
      <>
        <Icon name={icon} />
        <span className="sl-nav__label">{children}</span>
        {count !== undefined && <Count solid>{count}</Count>}
      </>
    ),
  })}</>;
}
const NavItem = defineMeta(NavItemImpl, {
  n: '24', group: 'Боковое меню: полное и рейл', name: 'Nav.Item', allowed: 'none',
  props: {
    icon: { type: 'IconName', required: true }, href: { type: 'string', required: true }, id: { type: 'string' },
    linkAs: { type: 'component' }, count: { type: 'number | string' },
  },
});

export interface NavGroupProps {
  title: string;
  icon: IconName;
  /** Раскрыть сразу. Группа с текущим пунктом раскрывается сама. */
  defaultOpen?: boolean;
  /** Пункты Nav.Item. */
  children?: ReactNode;
}
/** Сворачиваемая группа пунктов: <details>, работает без JS и с клавиатуры (Enter, пробел). */
function NavGroupImpl({ title, icon, defaultOpen, children }: NavGroupProps) {
  checkChildren(NavGroupImpl as unknown as SloykaMarked, children);
  const current = useContext(CurrentContext);
  const hasCurrent = current !== undefined && Children.toArray(children).some((c) => {
    if (!isValidElement(c)) return false;
    const pr = c.props as { href?: string; id?: string };
    return pr.href === current || pr.id === current;
  });
  return (
    <details className="sl-nav__group" open={defaultOpen || hasCurrent || undefined}>
      <summary className="sl-nav__head">
        <Icon name={icon} />
        <span className="sl-nav__label">{title}</span>
        <Icon name="chevron-down" />
      </summary>
      <div className="sl-nav__items">{children}</div>
    </details>
  );
}
const NavGroup = defineMeta(NavGroupImpl, {
  n: '24', group: 'Боковое меню: полное и рейл', name: 'Nav.Group', allowed: ['Nav.Item'],
  props: { title: { type: 'string', required: true }, icon: { type: 'IconName', required: true }, defaultOpen: { type: 'boolean' } },
});

export const Nav = Object.assign(NavBase, { Section: NavSection, Item: NavItem, Group: NavGroup });
