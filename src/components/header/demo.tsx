// Общие данные примеров шапки для историй «35 · Шапка и подвал» и «Каркас/Сайт».
import type { ReactNode } from 'react';
import { Header, Button, ThemeProvider, ThemeToggle } from '../../react';

export const LINKS = [
  { label: 'Главная', href: '#home', current: true },
  { label: 'Возможности', href: '#features' },
  { label: 'Цены', href: '#prices' },
  { label: 'Документация', href: '#docs' },
  { label: 'Контакты', href: '#contacts' },
];
export const FOOT = [{ label: 'Политика конфиденциальности', href: '#privacy' }, { label: 'Помощь', href: '#help' }];

export const themed = (n: ReactNode) => (
  <ThemeProvider defaultTheme={document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'} storageKey="sb-header-theme">{n}</ThemeProvider>
);

export function SiteHeader({ links = LINKS }: { links?: typeof LINKS }) {
  return (
    <Header brand={{ mark: 'П', name: 'Пульт' }} links={links}>
      <ThemeToggle />
      <Button size="sm" href="#login" hideLabelOnPhone icon="login">Войти</Button>
      <Button size="sm" variant="primary" href="#try">Попробовать</Button>
    </Header>
  );
}

