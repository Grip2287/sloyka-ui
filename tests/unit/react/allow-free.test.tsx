// Пять сценариев, ради которых в портале держали исключения no-native-elements (заказ «Факел-12»):
// перетаскивание файлов и статус выбора в FileInput, множественный Select, отключаемая группа Fieldset
// и именованный раздел Section. Всё — публичным API, без своих тегов.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRef } from 'react';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Form, FileInput, Select, Fieldset, Section, Field, Button, Table } from '../../../index';
import { resetWarnings } from '../../../src/core';

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => { resetWarnings(); warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { cleanup(); warn.mockRestore(); });

const file = (name: string) => new File(['x'], name);
/** Событие перетаскивания с файлами: jsdom не умеет DataTransfer, поэтому список подставляем сами. */
const drag = (el: Element, type: string, files: File[] = []) =>
  fireEvent(el, Object.assign(new Event(type, { bubbles: true, cancelable: true }), { dataTransfer: { files, types: ['Files'] } }));
/** jsdom не даёт записать в input.files не-FileList: следим за записью сами. */
function spyFiles(input: HTMLInputElement) {
  let current: unknown = [];
  const set = vi.fn((v: unknown) => { current = v; });
  Object.defineProperty(input, 'files', { configurable: true, get: () => current, set });
  return set;
}

describe('FileInput — перетаскивание', () => {
  it('зона показывает состояние перетаскивания', () => {
    const { container } = render(<FileInput label="Вложение" name="doc" />);
    const zone = container.querySelector('.sl-field')!;
    drag(zone, 'dragenter', [file('a.pdf')]);
    expect(zone.classList.contains('sl-field--drop')).toBe(true);
    drag(zone, 'dragleave');
    expect(zone.classList.contains('sl-field--drop')).toBe(false);
  });

  it('сброшенные файлы попадают в поле, onChange и onDrop', () => {
    const onChange = vi.fn();
    const onDrop = vi.fn();
    const { container } = render(<Form><FileInput label="Вложение" name="doc" onChange={onChange} onDrop={onDrop} /></Form>);
    const input = container.querySelector('input')!;
    const set = spyFiles(input);
    const f = file('a.pdf');
    drag(container.querySelector('.sl-field')!, 'drop', [f]);
    expect(set).toHaveBeenCalledWith([f]);
    expect(onChange).toHaveBeenCalledWith([f], expect.anything());
    expect(onDrop).toHaveBeenCalledWith([f], true);
  });

  it('в одиночном поле два файла — ошибка, прежний выбор сохраняется', () => {
    const onChange = vi.fn();
    const onDrop = vi.fn();
    const { container } = render(<FileInput label="Вложение" name="doc" onChange={onChange} onDrop={onDrop} />);
    const input = container.querySelector('input')!;
    const set = spyFiles(input);
    const two = [file('a.pdf'), file('b.pdf')];
    drag(container.querySelector('.sl-field')!, 'drop', two);
    expect(set).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
    expect(onDrop).toHaveBeenCalledWith(two, false);
    const status = container.querySelector('[role="status"]')!;
    expect(status.textContent).toBe('Можно выбрать только один файл');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('несколько файлов в поле multiple принимаются', () => {
    const { container } = render(<FileInput label="Фото" name="p" multiple />);
    const set = spyFiles(container.querySelector('input')!);
    const two = [file('a.jpg'), file('b.jpg')];
    drag(container.querySelector('.sl-field')!, 'drop', two);
    expect(set).toHaveBeenCalledWith(two);
  });

  it('отключённое поле (и поле в отключённой группе) игнорирует сброс', () => {
    for (const ui of [<FileInput label="Файл" name="f" disabled />, <Fieldset legend="Группа" disabled><FileInput label="Файл" name="f" /></Fieldset>]) {
      const onDrop = vi.fn();
      const { container, unmount } = render(ui);
      const zone = container.querySelector('.sl-field')!;
      const set = spyFiles(container.querySelector('input')!);
      drag(zone, 'dragenter', [file('a.pdf')]);
      expect(zone.classList.contains('sl-field--drop')).toBe(false);
      drag(zone, 'drop', [file('a.pdf')]);
      expect(set).not.toHaveBeenCalled();
      expect(onDrop).not.toHaveBeenCalled();
      unmount();
    }
  });
});

describe('FileInput — статус выбора', () => {
  it('живой статус показывает имена файлов без перевода фокуса', () => {
    const { container } = render(<FileInput label="Фото" name="p" multiple />);
    const input = container.querySelector('input')!;
    const status = container.querySelector('.sl-file-status')!;
    expect(status.getAttribute('role')).toBe('status');
    expect(status.textContent).toBe('');
    Object.defineProperty(input, 'files', { configurable: true, value: [file('a.jpg'), file('b.jpg')] });
    act(() => { input.dispatchEvent(new Event('change', { bubbles: true })); });
    expect(status.textContent).toBe('a.jpg, b.jpg');
    expect(document.activeElement).not.toBe(status);
  });

  it('статус есть в HTML сервера', () => {
    expect(renderToStaticMarkup(<FileInput label="Файл" name="f" />)).toContain('<span class="sl-file-status" role="status"></span>');
  });
});

describe('Select multiple', () => {
  const options = [{ value: 'a', label: 'А' }, { value: 'b', label: 'Б' }, { value: 'c', label: 'В' }];

  it('подпись, сохранённые значения, обязательность', () => {
    const { getByLabelText } = render(<Select label="Метки" name="tags" multiple required defaultValue={['a', 'c']} options={options} />);
    const select = getByLabelText('Метки') as HTMLSelectElement;
    expect(select.multiple).toBe(true);
    expect(select.required).toBe(true);
    expect(Array.from(select.selectedOptions).map((o) => o.value)).toEqual(['a', 'c']);
  });

  // jsdom кладёт в FormData только первое из выбранных; браузер — каждое отдельно (проверено в браузере).
  it('настоящий select multiple с одним name; отключённое поле не отправляется', () => {
    const { container } = render(<Form><Select label="Метки" name="tags" multiple defaultValue={['a', 'b']} options={options} /></Form>);
    const select = container.querySelector('select')!;
    expect(select.name).toBe('tags');
    expect(Array.from(select.selectedOptions, (o) => o.value)).toEqual(['a', 'b']);
    cleanup();
    const { container: c2 } = render(<Form><Select label="Метки" name="tags" multiple disabled defaultValue={['a']} options={options} /></Form>);
    expect(c2.querySelector('select')!.disabled).toBe(true);
  });

  it('onChange получает список выбранных третьим аргументом', () => {
    const onChange = vi.fn();
    const { getByLabelText } = render(<Select label="Метки" multiple options={options} onChange={onChange} />);
    const select = getByLabelText('Метки') as HTMLSelectElement;
    select.options[1].selected = true;
    select.options[2].selected = true;
    fireEvent.change(select);
    expect(onChange).toHaveBeenCalledWith('b', expect.anything(), ['b', 'c']);
  });
});

describe('Fieldset — группа полей', () => {
  it('доступное имя и отключение всего вложенного', () => {
    const { container, getByRole } = render(
      <Form>
        <Fieldset legend="Предпросмотр" disabled>
          <Field label="Имя" name="name" defaultValue="Иван" />
          <FileInput label="Файл" name="doc" />
          <Button type="button">Ок</Button>
        </Fieldset>
      </Form>,
    );
    const group = getByRole('group', { name: 'Предпросмотр' }) as HTMLFieldSetElement;
    expect(group.tagName).toBe('FIELDSET');
    expect(group.disabled).toBe(true);
    // Отключение вложенного делает браузер (jsdom его не умеет): поля, кнопки и файл — прямо внутри fieldset, не в legend.
    const controls = container.querySelectorAll('input, button');
    expect(controls).toHaveLength(3);
    for (const el of controls) expect(el.closest('fieldset'), el.outerHTML).toBe(group);
    expect(group.querySelector('legend')!.contains(controls[0])).toBe(false);
  });

  it('имя можно дать без видимой легенды; без имени — предупреждение', () => {
    const { getByRole } = render(<Fieldset aria-label="Контакты"><Field label="Почта" name="m" /></Fieldset>);
    expect(getByRole('group', { name: 'Контакты' })).toBeTruthy();
    render(<Fieldset><Field label="Почта" name="m" /></Fieldset>);
    expect(warn).toHaveBeenCalled();
  });
});

describe('Section — именованный раздел', () => {
  it('id для ссылок #id, доступное имя и data-measure', () => {
    const { getByRole } = render(<Section id="funnel" label="Воронка" measure="count"><Table columns={[{ key: 'a', title: 'А' }]} rows={[{ a: '1' }]} rowKey="a" /></Section>);
    const s = getByRole('region', { name: 'Воронка' });
    expect(s.tagName).toBe('SECTION');
    expect(s.id).toBe('funnel');
    expect(s.getAttribute('data-measure')).toBe('count');
  });

  it('журнал: роль log, фокус с клавиатуры, прокрутка и ref', () => {
    const ref = createRef<HTMLElement>();
    const onScroll = vi.fn();
    const { getByRole } = render(<Section ref={ref} label="Обсуждение" role="log" focusable onScroll={onScroll}>текст</Section>);
    const log = getByRole('log', { name: 'Обсуждение' });
    expect(ref.current).toBe(log);
    expect(log.tabIndex).toBe(0);
    fireEvent.scroll(log);
    expect(onScroll).toHaveBeenCalled();
  });

  it('график: указатель и нажатие', () => {
    const h = { onPointerDown: vi.fn(), onPointerMove: vi.fn(), onPointerUp: vi.fn(), onPointerLeave: vi.fn(), onClick: vi.fn() };
    const { getByRole } = render(<Section label="Этапы" {...h}>график</Section>);
    const s = getByRole('region', { name: 'Этапы' });
    fireEvent.pointerDown(s); fireEvent.pointerMove(s); fireEvent.pointerUp(s); fireEvent.pointerLeave(s); fireEvent.click(s);
    for (const fn of Object.values(h)) expect(fn).toHaveBeenCalled();
  });

  it('без имени — предупреждение', () => {
    render(<Section>текст</Section>);
    expect(warn).toHaveBeenCalled();
  });
});
