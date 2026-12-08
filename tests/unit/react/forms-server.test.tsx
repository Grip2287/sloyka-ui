import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Form, Field, HiddenField, Checkbox, Card, Button } from '../../../index';
import { resetWarnings } from '../../../src/core';

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => { resetWarnings(); warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { cleanup(); warn.mockRestore(); });

const formData = (form: HTMLFormElement) => new FormData(form);

describe('HiddenField — скрытое поле серверной формы', () => {
  it('значение есть в HTML сервера и попадает в FormData', () => {
    const html = renderToStaticMarkup(<Form action="/save" method="post"><HiddenField name="csrf" value="t0k3n" /></Form>);
    expect(html).toContain('<input type="hidden" name="csrf" value="t0k3n"/>');
    const { container } = render(<Form action="/save" method="post"><HiddenField name="csrf" value="t0k3n" /><HiddenField name="nonce" value="42" /></Form>);
    const fd = formData(container.querySelector('form')!);
    expect(fd.get('csrf')).toBe('t0k3n');
    expect(fd.get('nonce')).toBe('42');
  });
  it('можно положить в карточку вместе с полями', () => {
    render(<Card><HiddenField name="id" value="7" /><Field label="Имя" name="name" /></Card>);
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('Form.encType', () => {
  it('multipart/form-data для файлов', () => {
    const { container } = render(<Form action="/upload" method="post" encType="multipart/form-data"><Button type="submit">Ок</Button></Form>);
    expect(container.querySelector('form')!.getAttribute('enctype')).toBe('multipart/form-data');
  });
  it('по умолчанию атрибута нет', () => {
    const { container } = render(<Form action="/save" method="post"><Button type="submit">Ок</Button></Form>);
    expect(container.querySelector('form')!.hasAttribute('enctype')).toBe(false);
  });
  it('неизвестное значение — предупреждение и атрибута нет', () => {
    const { container } = render(<Form action="/save" method="post" encType={'json' as never}><Button type="submit">Ок</Button></Form>);
    expect(container.querySelector('form')!.hasAttribute('enctype')).toBe(false);
    expect(warn).toHaveBeenCalled();
  });
});

describe('Field — числа и даты', () => {
  it('min, max, step у числа доходят до input', () => {
    const { container } = render(<Field label="Сумма" name="sum" type="number" min={0} max={100} step="any" required />);
    const input = container.querySelector('input')!;
    expect(input.getAttribute('type')).toBe('number');
    expect(input.getAttribute('min')).toBe('0');
    expect(input.getAttribute('max')).toBe('100');
    expect(input.getAttribute('step')).toBe('any');
    expect(input.required).toBe(true);
  });
  it('date: значение YYYY-MM-DD в FormData, границы дат', () => {
    const { container } = render(<Form action="/r"><Field label="Дата" name="day" type="date" min="2026-01-01" max="2026-12-31" defaultValue="2026-12-08" /></Form>);
    const input = container.querySelector('input')!;
    expect(input.getAttribute('type')).toBe('date');
    expect(input.getAttribute('min')).toBe('2026-01-01');
    expect(formData(container.querySelector('form')!).get('day')).toBe('2026-12-08');
  });
  it('datetime-local сохраняет местное время без пересчёта', () => {
    const { container } = render(<Form action="/r"><Field label="Начало" name="start" type="datetime-local" defaultValue="2026-12-08T09:30" /></Form>);
    expect(container.querySelector('input')!.getAttribute('type')).toBe('datetime-local');
    expect(formData(container.querySelector('form')!).get('start')).toBe('2026-12-08T09:30');
  });
  it('пустая обязательная дата не проходит проверку браузера', () => {
    const { container } = render(<Field label="Дата" name="day" type="date" required />);
    expect(container.querySelector('input')!.required).toBe(true);
  });
});

describe('Checkbox.value', () => {
  it('отмеченный флажок отправляет своё значение, снятый — ничего', () => {
    const { container } = render(
      <Form action="/r">
        <Checkbox name="ids" value="17" defaultChecked>Заявка 17</Checkbox>
        <Checkbox name="ids" value="18">Заявка 18</Checkbox>
        <Checkbox name="ids" value="19" defaultChecked>Заявка 19</Checkbox>
      </Form>,
    );
    expect(formData(container.querySelector('form')!).getAll('ids')).toEqual(['17', '19']);
  });
  it('в HTML сервера value и checked на месте', () => {
    const html = renderToStaticMarkup(<Checkbox name="agree" value="yes" defaultChecked disabled>Да</Checkbox>);
    expect(html).toMatch(/value="yes"/);
    expect(html).toMatch(/checked=""/);
    expect(html).toMatch(/disabled=""/);
  });
});

describe('Card.id — адресуемая секция', () => {
  it('id на карточке, название из Card.Head доступно скринридеру', () => {
    const { container } = render(<Card id="analytics-details"><Card.Head title="Предложения" /></Card>);
    const card = container.querySelector('#analytics-details')!;
    expect(card.tagName).toBe('ARTICLE');
    const labelledBy = card.getAttribute('aria-labelledby')!;
    expect(container.querySelector(`[id="${labelledBy}"]`)!.textContent).toBe('Предложения');
  });
  it('id есть в HTML сервера — ссылка #id работает без JS', () => {
    const html = renderToStaticMarkup(<Card id="analytics-details"><Card.Head title="Предложения" /></Card>);
    expect(html).toContain('id="analytics-details"');
  });
  it('без id — без aria-labelledby, как раньше', () => {
    const { container } = render(<Card><Card.Head title="Склад" /></Card>);
    expect(container.querySelector('article')!.hasAttribute('aria-labelledby')).toBe(false);
    expect(container.querySelector('.sl-card__title')!.hasAttribute('id')).toBe(false);
  });
});
