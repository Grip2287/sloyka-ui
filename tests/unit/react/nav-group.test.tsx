import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Nav, Shell, Topbar, Page } from '../../../index';
import { resetWarnings } from '../../../src/core';

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => { resetWarnings(); warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { cleanup(); warn.mockRestore(); });

const menu = (current?: string, defaultOpen?: boolean) => (
  <Nav current={current}>
    <Nav.Item href="/" icon="grid">Объекты</Nav.Item>
    <Nav.Group title="Настройки" icon="settings" defaultOpen={defaultOpen}>
      <Nav.Item href="/users" icon="users">Пользователи</Nav.Item>
      <Nav.Item href="/roles" icon="shield">Роли</Nav.Item>
    </Nav.Group>
  </Nav>
);

describe('Nav.Group — сворачиваемая группа меню', () => {
  it('details/summary: работает без JS и с клавиатуры', () => {
    const { container } = render(menu());
    const details = container.querySelector('details.sl-nav__group')!;
    expect(details).not.toBeNull();
    expect(details.querySelector(':scope > summary')!.textContent).toContain('Настройки');
    expect(details.querySelectorAll('.sl-nav__item')).toHaveLength(2);
    expect(warn).not.toHaveBeenCalled();
  });
  it('по умолчанию свёрнута; defaultOpen раскрывает', () => {
    const { container } = render(menu());
    expect(container.querySelector('details')!.open).toBe(false);
    cleanup();
    const { container: c2 } = render(menu(undefined, true));
    expect(c2.querySelector('details')!.open).toBe(true);
  });
  it('группа с текущим пунктом раскрыта сама', () => {
    const html = renderToStaticMarkup(menu('/roles'));
    expect(html).toMatch(/<details class="sl-nav__group" open=""/);
    expect(html).toContain('aria-current="page"');
  });
  it('заголовок группы не закрывает мобильное меню, пункт — закрывает', () => {
    const { container } = render(
      <Shell topbar={<Topbar brand={{ mark: 'S', name: 'S' }} />} nav={menu('/', true)}><Page>x</Page></Shell>,
    );
    const shell = container.querySelector('.sl-shell')!;
    fireEvent.click(screen.getByLabelText('Меню'));
    fireEvent.click(container.querySelector('summary')!);
    expect(shell.hasAttribute('data-nav-open')).toBe(true);
    fireEvent.click(screen.getByText('Роли'));
    expect(shell.hasAttribute('data-nav-open')).toBe(false);
  });
  it('в группе можно только пункты', () => {
    render(<Nav><Nav.Group title="Г" icon="grid"><Nav.Section title="Нельзя" /></Nav.Group></Nav>);
    expect(warn).toHaveBeenCalled();
  });
});
