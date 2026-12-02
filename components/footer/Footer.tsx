import { Fragment, type ReactNode } from 'react';
import { defineMeta, renderLink, type LinkLike } from '../../src/core';

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterProps {
  /** Строка слева: «© 2026 «Пульт» · версия 4.2.0». */
  text: ReactNode;
  /** Ссылки справа: помощь, политика, сообщить об ошибке. */
  links?: FooterLink[];
  /** Ссылка роутера (next/link и т. п.). */
  linkAs?: LinkLike;
}

export const Footer = defineMeta(function Footer({ text, links, linkAs }: FooterProps) {
  return (
    <footer className="sl-footer">
      <span className="sl-footer__text">{text}</span>
      {links && links.length > 0 && (
        <nav className="sl-footer__links" aria-label="Ссылки подвала">
          {links.map((l) => <Fragment key={l.href}>{renderLink({ href: l.href, linkAs, className: 'sl-footer__link', children: l.label })}</Fragment>)}
        </nav>
      )}
    </footer>
  );
}, {
  n: '35', group: 'Шапка и подвал', name: 'Footer', allowed: 'none',
  props: {
    text: { type: 'ReactNode', required: true },
    links: { type: '{ label, href }[]' },
    linkAs: { type: 'LinkLike' },
  },
});
