import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Form, FileInput, Card, Button } from '../../../index';
import { resetWarnings } from '../../../src/core';

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => { resetWarnings(); warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { cleanup(); warn.mockRestore(); });

describe('FileInput — поле загрузки файла', () => {
  it('настоящий input type=file с name, accept, multiple, required, disabled', () => {
    const { container } = render(<FileInput label="Фото" name="photos" accept="image/*" multiple required />);
    const input = container.querySelector('input')!;
    expect(input.type).toBe('file');
    expect(input.name).toBe('photos');
    expect(input.accept).toBe('image/*');
    expect(input.multiple).toBe(true);
    expect(input.required).toBe(true);
    const { container: c2 } = render(<FileInput label="Фото" name="p" disabled />);
    expect(c2.querySelector('input')!.disabled).toBe(true);
  });
  it('подпись, пояснение и ошибка связаны с полем', () => {
    const { container, getByLabelText } = render(<FileInput label="Договор" name="doc" hint="PDF до 10 МБ" error="Файл слишком большой" />);
    const input = getByLabelText('Договор') as HTMLInputElement;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const ids = input.getAttribute('aria-describedby')!.split(' ');
    expect(ids.map((id) => container.querySelector(`[id="${id}"]`)!.textContent)).toEqual(['PDF до 10 МБ', 'Файл слишком большой']);
  });
  it('без подписи и aria-label — предупреждение', () => {
    render(<FileInput name="f" />);
    expect(warn).toHaveBeenCalled();
  });
  it('поле участвует в отправке формы (FormData содержит файл)', () => {
    const { container } = render(<Form action="/upload" method="post" encType="multipart/form-data"><FileInput label="Файл" name="doc" /><Button type="submit">Ок</Button></Form>);
    expect(new FormData(container.querySelector('form')!).get('doc')).toBeInstanceOf(File);
  });
  it('onChange получает список файлов', () => {
    const onChange = vi.fn();
    const { container } = render(<FileInput label="Файл" name="doc" onChange={onChange} />);
    const input = container.querySelector('input')!;
    const file = new File(['abc'], 'a.txt');
    Object.defineProperty(input, 'files', { value: [file] });
    input.dispatchEvent(new Event('change', { bubbles: true }));
    expect(onChange).toHaveBeenCalledWith([file], expect.anything());
  });
  it('работает без JS: поле есть в HTML сервера', () => {
    const html = renderToStaticMarkup(<FileInput label="Фото" name="photo" accept=".jpg,.png" />);
    const input = html.match(/<input[^>]*>/)![0];
    for (const a of ['type="file"', 'name="photo"', 'accept=".jpg,.png"']) expect(input).toContain(a);
  });
  it('можно положить в карточку', () => {
    render(<Card><FileInput label="Файл" name="f" /></Card>);
    expect(warn).not.toHaveBeenCalled();
  });
});
