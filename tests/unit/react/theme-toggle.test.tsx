import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, screen } from '@testing-library/react';
import { ThemeProvider, ThemeToggle } from '../../../index';

afterEach(() => { cleanup(); localStorage.clear(); delete document.documentElement.dataset.theme; });

describe('ThemeToggle и нативный theme.js на одной странице', () => {
  it('щелчок помечен как обработанный (defaultPrevented), чтобы theme.js не переключил тему второй раз', () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    let prevented: boolean | null = null;
    const spy = (e: Event) => { prevented = e.defaultPrevented; };
    document.addEventListener('click', spy);
    screen.getByRole('button', { name: 'Тёмная тема' }).click();
    document.removeEventListener('click', spy);
    expect(prevented).toBe(true);
  });
});
