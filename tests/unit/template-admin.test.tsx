import { describe, it, expect } from 'vitest';
import { createDemoData, money, date, orderStatus } from '../../src/templates/admin/data';
import { queryList } from '../../src/templates/admin/list';
import { validate, rules } from '../../src/templates/admin/form';
import { parseRoute, to } from '../../src/templates/admin/routes';

describe('шаблон «Админка»: данные', () => {
  it('одни и те же при каждой загрузке', () => {
    const a = createDemoData();
    const b = createDemoData();
    expect(a).toEqual(b);
    expect(a.customers).toHaveLength(30);
    expect(a.products).toHaveLength(12);
    expect(a.orders).toHaveLength(80);
    expect(a.products.filter((p) => p.stock < 5).length).toBeGreaterThan(0);
  });

  it('форматирование', () => {
    expect(money(12490)).toBe('12 490 ₽'.replace(' ', ' '));
    expect(money(null)).toBe('—');
    expect(date('2026-03-07')).toBe('07.03.2026');
    expect(orderStatus('paid').name).toBe('Оплачен');
    expect(orderStatus('???').tone).toBe('off');
  });
});

describe('шаблон «Админка»: список', () => {
  const rows = [
    { id: 1, name: 'Кружка', category: 'Посуда', price: 590 },
    { id: 2, name: 'Лампа', category: 'Свет', price: 2790 },
    { id: 3, name: 'Кружка большая', category: 'Посуда', price: 790 },
  ];

  it('поиск по полям, фильтр, сортировка', () => {
    const r = queryList(rows, { q: 'круж', fields: ['name'], filters: { category: 'Посуда' }, sort: 'price:DESC', page: 1, perPage: 10 });
    expect(r.rows.map((x) => x.id)).toEqual([3, 1]);
    expect(r.total).toBe(2);
    expect(r.pages).toBe(1);
  });

  it('пустой фильтр не фильтрует; страницы', () => {
    const r = queryList(rows, { q: '', fields: ['name'], filters: { category: '' }, sort: 'name:ASC', page: 2, perPage: 2 });
    expect(r.total).toBe(3);
    expect(r.pages).toBe(2);
    expect(r.rows.map((x) => x.id)).toEqual([2]);
  });

  it('страница за концом списка — последняя', () => {
    const r = queryList(rows, { q: '', fields: ['name'], filters: {}, sort: 'id:ASC', page: 9, perPage: 2 });
    expect(r.page).toBe(2);
    expect(r.rows.map((x) => x.id)).toEqual([3]);
  });
});

describe('шаблон «Админка»: проверка формы', () => {
  it('обязательные, число не меньше, email', () => {
    const errors = validate(
      { name: '', qty: 0, email: 'нет', price: 10 },
      { name: [rules.required], qty: [rules.required, rules.min(1)], email: [rules.required, rules.email], price: [rules.min(0)] },
    );
    expect(errors).toEqual({ name: 'Обязательное поле', qty: 'Не меньше 1', email: 'Неверный email' });
  });

  it('без ошибок — пустой объект', () => {
    expect(validate({ name: 'Кружка' }, { name: [rules.required] })).toEqual({});
  });
});

describe('шаблон «Админка»: адреса страниц', () => {
  it('разбирает #-адрес', () => {
    expect(parseRoute('')).toEqual({ page: 'dashboard' });
    expect(parseRoute('#/orders')).toEqual({ page: 'orders' });
    expect(parseRoute('#/orders/new')).toEqual({ page: 'order-new' });
    expect(parseRoute('#/orders/1004')).toEqual({ page: 'order', id: 1004 });
    expect(parseRoute('#/customers/7')).toEqual({ page: 'customer', id: 7 });
    expect(parseRoute('#/customers/7/edit')).toEqual({ page: 'customer-edit', id: 7 });
    expect(parseRoute('#/products/new')).toEqual({ page: 'product-new' });
    expect(parseRoute('#/login')).toEqual({ page: 'login' });
    expect(parseRoute('#/nope')).toEqual({ page: 'not-found' });
  });

  it('строит адреса', () => {
    expect(to.orders()).toBe('#/orders');
    expect(to.order(1004)).toBe('#/orders/1004');
    expect(to.customerEdit(7)).toBe('#/customers/7/edit');
    expect(parseRoute(to.productNew())).toEqual({ page: 'product-new' });
  });
});

// ---------- Страницы и приложение ----------
import { render, screen, fireEvent, cleanup, act, within } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { AdminTemplate } from '../../src/templates/admin/AdminApp';

describe('шаблон «Админка»: приложение', () => {
  beforeEach(() => { window.location.hash = ''; });
  afterEach(cleanup);
  const goTo = (hash: string) => act(() => { window.location.hash = hash; window.dispatchEvent(new HashChangeEvent('hashchange')); });

  it('вход: неверный пароль — ошибка, admin/admin — обзор', () => {
    render(<AdminTemplate />);
    const login = (u: string, p: string) => {
      fireEvent.change(screen.getByLabelText('Имя пользователя'), { target: { value: u } });
      fireEvent.change(screen.getByLabelText('Пароль'), { target: { value: p } });
      fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
    };
    login('admin', 'нет');
    expect(screen.getByText('Неверный логин или пароль')).toBeTruthy();
    login('admin', 'admin');
    expect(screen.getByRole('heading', { name: 'Обзор' })).toBeTruthy();
    expect(screen.getByText(/Заканчиваются товары/)).toBeTruthy();
  });

  it('заказы: поиск и фильтр, страницы', () => {
    render(<AdminTemplate signedIn />);
    goTo('#/orders');
    expect(screen.getByRole('heading', { name: 'Заказы' })).toBeTruthy();
    expect(document.querySelectorAll('tbody tr')).toHaveLength(10);
    fireEvent.change(screen.getByLabelText('Статус'), { target: { value: 'cancelled' } });
    const rows = [...document.querySelectorAll('tbody tr')];
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.textContent!.includes('Отменён'))).toBe(true);
    fireEvent.change(screen.getByPlaceholderText('Номер, клиент или товар'), { target: { value: 'нет такого' } });
    expect(screen.getByText(/Ничего не найдено/)).toBeTruthy();
  });

  it('новый товар: пустая форма — ошибки под полями, заполненная — товар в списке', () => {
    render(<AdminTemplate signedIn />);
    goTo('#/products/new');
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
    expect(screen.getAllByText('Обязательное поле').length).toBe(3);
    fireEvent.change(screen.getByLabelText('Название'), { target: { value: 'Кувшин' } });
    fireEvent.change(screen.getByLabelText('Категория'), { target: { value: 'Посуда' } });
    fireEvent.change(screen.getByLabelText('Цена, ₽'), { target: { value: '1500' } });
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
    goTo(window.location.hash);
    expect(screen.getByRole('heading', { name: 'Товары' })).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText('Поиск товара'), { target: { value: 'кувшин' } });
    expect(within(document.querySelector('tbody')!).getByText('Кувшин')).toBeTruthy();
    expect(screen.getByText('Товар «Кувшин» сохранён')).toBeTruthy();
  });

  it('заказ: удаление после подтверждения', () => {
    render(<AdminTemplate signedIn />);
    goTo('#/orders/1004');
    expect(screen.getByRole('heading', { name: 'Заказ №1004' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    const dialog = screen.getByRole('alertdialog', { hidden: true });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Удалить', hidden: true }));
    goTo(window.location.hash);
    expect(window.location.hash).toBe('#/orders');
    expect(screen.getByText('Заказ №1004 удалён')).toBeTruthy();
  });

  it('несуществующая страница и выход', () => {
    render(<AdminTemplate signedIn />);
    goTo('#/orders/1');
    expect(screen.getByText('Страница не найдена')).toBeTruthy();
    goTo('#/login');
    expect(screen.getByRole('button', { name: 'Войти' })).toBeTruthy();
  });
});

// ---------- Сборка шаблона: React-исходники и HTML-страницы ----------
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { nativeHref, scriptsFor } from '../../scripts/gen-templates.js';

describe('шаблон «Админка»: сборка (нужен npm run build)', () => {
  it('адреса React → файлы HTML', () => {
    expect(nativeHref('#/')).toBe('index.html');
    expect(nativeHref('#/login')).toBe('login.html');
    expect(nativeHref('#/orders/1004')).toBe('order.html');
    expect(nativeHref('#/customers/7/edit')).toBe('customer-edit.html');
    expect(nativeHref('#/products/new')).toBe('product-new.html');
  });

  it('12 HTML-страниц: ссылки ведут на существующие файлы, скрипты подключены', () => {
    const dir = 'native/templates/admin';
    const files = readdirSync(dir);
    expect(files).toHaveLength(12);
    for (const f of files) {
      const html = readFileSync(`${dir}/${f}`, 'utf8');
      for (const [, href] of html.matchAll(/href="([^"#:]+\.html)"/g)) expect(existsSync(`${dir}/${href}`), `${f} → ${href}`).toBe(true);
      expect(html).not.toMatch(/href="#\//);
      for (const s of scriptsFor(html)) expect(html).toContain(`<script src="../../${s}"></script>`);
    }
    const edit = readFileSync(`${dir}/customer-edit.html`, 'utf8');
    expect(edit).toContain('data-sl-open="delete-confirm"');
    expect(edit).toMatch(/data-sl-require="[^"]+"/);
    expect(readFileSync(`${dir}/login.html`, 'utf8')).toContain('action="index.html"');
  });

  it('React-исходники импортируют только из sloyka, без витрины и HTML-сборки', () => {
    const dir = 'templates/admin/react';
    const files = readdirSync(dir);
    expect(files).toContain('main.tsx');
    expect(files.some((f) => f.includes('stories') || f.includes('native-pages'))).toBe(false);
    for (const f of files) expect(readFileSync(`${dir}/${f}`, 'utf8'), f).not.toMatch(/from '\.\.\/\.\.\/react'/);
  });
});
