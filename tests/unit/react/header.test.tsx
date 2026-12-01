import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import { Header, Footer, Shell, Topbar, Nav, Button } from '../../../src/react';

afterEach(cleanup);

const LINKS = [
  { label: 'Главная', href: '/', current: true },
  { label: 'Цены', href: '/prices' },
];

describe('Header', () => {
  it('знак, ссылки разделов и действия', () => {
    const { container, getByRole } = render(
      <Header brand={{ mark: 'П', name: 'Пульт' }} links={LINKS}><Button size="sm">Войти</Button></Header>,
    );
    const h = container.querySelector('header.sl-header')!;
    expect(h.querySelector('a.sl-header__brand')!.getAttribute('href')).toBe('/');
    expect(h.querySelector('.sl-brand__text')!.textContent).toBe('Пульт');
    const nav = getByRole('navigation', { name: 'Основное меню' });
    expect(nav.className).toBe('sl-header__nav');
    const links = nav.querySelectorAll('a.sl-header__link');
    expect(links).toHaveLength(2);
    expect(links[0].getAttribute('aria-current')).toBe('page');
    expect(links[1].hasAttribute('aria-current')).toBe(false);
    expect(h.querySelector('.sl-header__end .sl-btn')!.textContent).toBe('Войти');
  });

  it('кнопка меню на телефоне открывает и закрывает ссылки', () => {
    const { container, getByRole } = render(<Header brand={{ mark: 'П', name: 'Пульт' }} links={LINKS} />);
    const h = container.querySelector('.sl-header')!;
    const btn = getByRole('button', { name: 'Меню' });
    expect(btn.getAttribute('aria-controls')).toBe('sl-header-nav');
    expect(container.querySelector('#sl-header-nav')).not.toBeNull();
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(btn);
    expect(h.hasAttribute('data-open')).toBe(true);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(h.hasAttribute('data-open')).toBe(false);
    fireEvent.click(btn);
    fireEvent.click(container.querySelectorAll('.sl-header__link')[1]);
    expect(h.hasAttribute('data-open')).toBe(false);
  });

  it('без ссылок нет ни меню, ни кнопки', () => {
    const { container } = render(<Header brand={{ mark: 'П', name: 'Пульт' }} />);
    expect(container.querySelector('nav')).toBeNull();
    expect(container.querySelector('.sl-header__toggle')).toBeNull();
  });

  it('ссылка роутера через linkAs', () => {
    const L = ({ href, children, ...r }: any) => <a data-router="" href={href} {...r}>{children}</a>;
    const { container } = render(<Header brand={{ mark: 'П', name: 'Пульт' }} links={LINKS} linkAs={L} />);
    expect(container.querySelectorAll('[data-router]').length).toBe(3);
  });
});

describe('Footer', () => {
  it('строка текста и ссылки', () => {
    const { container, getByRole } = render(
      <Footer text="© 2026 «Пульт» · версия 4.2.0" links={[{ label: 'Помощь', href: '/help' }]} />,
    );
    const f = container.querySelector('footer.sl-footer')!;
    expect(f.querySelector('.sl-footer__text')!.textContent).toBe('© 2026 «Пульт» · версия 4.2.0');
    const nav = getByRole('navigation', { name: 'Ссылки подвала' });
    expect(nav.querySelector('a.sl-footer__link')!.getAttribute('href')).toBe('/help');
  });

  it('без ссылок — только текст', () => {
    const { container } = render(<Footer text="© 2026" />);
    expect(container.querySelector('nav')).toBeNull();
  });
});

describe('Shell с подвалом', () => {
  it('подвал после рабочей области', () => {
    const { container } = render(
      <Shell topbar={<Topbar brand={{ mark: 'П', name: 'Пульт' }} />} nav={<Nav><Nav.Item href="/" icon="grid">Объекты</Nav.Item></Nav>} footer={<Footer text="© 2026" />}>
        <p>Страница</p>
      </Shell>,
    );
    const kids = [...container.querySelector('.sl-shell')!.children].map((e) => e.className);
    expect(kids.at(-2)).toBe('sl-shell__main');
    expect(kids.at(-1)).toBe('sl-footer');
  });
});
