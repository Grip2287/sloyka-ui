// Тестовое приложение «как у пользователя»: пакет sloyka из npm pack, шаблон админки, свои стили сайта.
// ?page=extras — страница с флажками; ?run=… — самопроверка, которая отправляет результат на /__report.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'sloyka/styles.css';
import './site.css';
import { ThemeProvider } from 'sloyka';
import { AdminTemplate } from './admin/AdminApp';
import { Extras } from './Extras';
import { selftest } from './selftest';

const q = new URLSearchParams(location.search);
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {q.get('page') === 'extras' ? <ThemeProvider><Extras /></ThemeProvider> : <AdminTemplate signedIn />}
  </StrictMode>,
);
if (q.get('run')) selftest(q.get('run')!, q.get('page') === 'extras');
// ?demo=menu — открыть меню на телефоне, ?demo=dialog — открыть подтверждение удаления (для снимков)
const demo = q.get('demo');
if (demo) setTimeout(() => {
  if (demo === 'menu') document.querySelector<HTMLElement>('.sl-shell__toggle')?.click();
  if (demo === 'dialog') {
    location.hash = '#/products/1';
    setTimeout(() => Array.from(document.querySelectorAll<HTMLElement>('button')).find((b) => b.textContent?.trim() === 'Удалить')?.click(), 600);
  }
}, 700);
