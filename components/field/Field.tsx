'use client';
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { defineMeta, pick, warnOnce, cx } from '../../src/core';
import { Icon } from '../icon/Icon';
import { Button } from '../button/Button';

const TYPES = ['text', 'email', 'password', 'tel', 'number', 'url', 'date', 'datetime-local'] as const;

interface Chrome {
  /** Видимая подпись над полем. */
  label?: string;
  /** Пояснение под полем. */
  hint?: string;
  /** Текст ошибки: ставит aria-invalid и связывается с полем. */
  error?: string;
}

/** Идентификаторы и aria-атрибуты связи подписи, пояснения и ошибки с полем. */
function useAssoc(c: string, { label, hint, error }: Chrome, ariaLabel: string | undefined) {
  const base = useId();
  if (!label && !ariaLabel) warnOnce(c, 'name', 'нужен label или aria-label: без них у поля нет имени');
  const labelId = `${base}-label`;
  const hintId = `${base}-hint`;
  const errorId = `${base}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  return {
    labelId, hintId, errorId,
    aria: {
      'aria-labelledby': label ? labelId : undefined,
      'aria-label': label ? undefined : ariaLabel,
      'aria-describedby': describedBy,
      'aria-invalid': error ? (true as const) : undefined,
    },
  };
}

function Shell({ label, hint, error, ids, children }: Chrome & { ids: { labelId: string; hintId: string; errorId: string }; children: ReactNode }) {
  return (
    <label className="sl-field">
      {label && <span className="sl-label" id={ids.labelId}>{label}</span>}
      {children}
      {hint && <span className="sl-hint" id={ids.hintId}>{hint}</span>}
      {error && <span className="sl-error" id={ids.errorId}>{error}</span>}
    </label>
  );
}

export interface FieldProps extends Chrome {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: (typeof TYPES)[number];
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'email' | 'url' | 'search' | 'none';
  /** Нижняя граница: число для number, «YYYY-MM-DD» для date, «YYYY-MM-DDTHH:MM» для datetime-local. */
  min?: number | string;
  /** Верхняя граница, в том же виде, что min. */
  max?: number | string;
  /** Шаг: число или 'any' (дробные без ограничения). */
  step?: number | 'any';
  /** Имя поля, если нет видимой подписи. */
  'aria-label'?: string;
}

export const Field = defineMeta(function Field(p: FieldProps) {
  const assoc = useAssoc('Field', p, p['aria-label']);
  const type = pick('Field', 'type', p.type, TYPES, 'text');
  return (
    <Shell label={p.label} hint={p.hint} error={p.error} ids={assoc}>
      <input className="sl-input" name={p.name} value={p.value} defaultValue={p.defaultValue} placeholder={p.placeholder}
        type={type === 'text' ? undefined : type} required={p.required} disabled={p.disabled}
        autoComplete={p.autoComplete} inputMode={p.inputMode} min={p.min} max={p.max} step={p.step} {...assoc.aria}
        onChange={(e) => p.onChange?.(e.target.value, e)} />
    </Shell>
  );
}, {
  n: '02', group: 'Поля ввода', name: 'Field', allowed: 'none',
  props: {
    label: { type: 'string' }, hint: { type: 'string' }, error: { type: 'string' }, name: { type: 'string' },
    value: { type: 'string' }, defaultValue: { type: 'string' }, onChange: { type: 'function' }, placeholder: { type: 'string' },
    type: { type: 'enum', options: TYPES, default: 'text' }, required: { type: 'boolean' }, disabled: { type: 'boolean' },
    autoComplete: { type: 'string' }, inputMode: { type: 'string' },
    min: { type: 'number | string' }, max: { type: 'number | string' }, step: { type: "number | 'any'" },
    'aria-label': { type: 'string' },
  },
});

export interface HiddenFieldProps {
  name: string;
  value: string;
}

/** Скрытое поле серверной формы: CSRF-токен, идентификатор записи, скрытые фильтры. Ничего не рисует. */
export const HiddenField = defineMeta(function HiddenField({ name, value }: HiddenFieldProps) {
  return <input type="hidden" name={name} value={value} />;
}, {
  n: '02', group: 'Поля ввода', name: 'HiddenField', allowed: 'none',
  props: { name: { type: 'string', required: true }, value: { type: 'string', required: true } },
});

export interface FileInputProps extends Chrome {
  name?: string;
  /** Какие файлы можно выбрать: «image/*», «.pdf,.docx». */
  accept?: string;
  /** Несколько файлов сразу. */
  multiple?: boolean;
  required?: boolean;
  disabled?: boolean;
  /** Вызывается со списком выбранных файлов (и после выбора, и после сброса на поле). */
  onChange?: (files: File[], event: ChangeEvent<HTMLInputElement>) => void;
  /** Файлы сброшены на поле: accepted=false, если сброс отклонён (в одиночное поле — несколько файлов). Для журнала событий. */
  onDrop?: (files: File[], accepted: boolean) => void;
  /** Имя поля, если нет видимой подписи. */
  'aria-label'?: string;
}

const ONLY_ONE = 'Можно выбрать только один файл';

/**
 * Загрузка файла: настоящий input type=file. Работает без JS и с клавиатуры. Всё поле — зона сброса файлов
 * (класс sl-field--drop при перетаскивании). Живой статус под полем называет выбранные файлы или ошибку сброса.
 * Отключённое поле, в том числе внутри отключённого Fieldset, сброс игнорирует.
 */
export const FileInput = defineMeta(function FileInput(p: FileInputProps) {
  const assoc = useAssoc('FileInput', p, p['aria-label']);
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean }>({ text: '' });
  /** Поле отключено само или внутри отключённого fieldset. */
  const off = () => !input.current || input.current.matches(':disabled') || !!input.current.closest('fieldset[disabled]');
  /** Файлы, не текст: только их принимает зона. */
  const isFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes('Files');
  const onDragOver = (e: DragEvent<HTMLLabelElement>) => {
    if (!isFiles(e)) return;
    e.preventDefault(); // иначе браузер откроет файл вместо страницы
    if (off()) { e.dataTransfer.dropEffect = 'none'; return; }
    e.dataTransfer.dropEffect = 'copy';
    setOver(true);
  };
  const onDragLeave = (e: DragEvent<HTMLLabelElement>) => {
    if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
    setOver(false);
  };
  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    if (!isFiles(e)) return;
    e.preventDefault();
    setOver(false);
    if (off()) return;
    const files = Array.from(e.dataTransfer.files ?? []);
    if (!files.length) return;
    if (!p.multiple && files.length > 1) {
      setStatus({ text: ONLY_ONE, error: true });
      p.onDrop?.(files, false);
      return;
    }
    const el = input.current!;
    el.files = e.dataTransfer.files; // файлы уходят с формой, как выбранные вручную
    el.dispatchEvent(new Event('change', { bubbles: true }));
    p.onDrop?.(files, true);
  };
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setStatus({ text: files.map((f) => f.name).join(', ') });
    p.onChange?.(files, e);
  };
  return (
    <label className={cx('sl-field', over && 'sl-field--drop')}
      onDragEnter={onDragOver} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
      {p.label && <span className="sl-label" id={assoc.labelId}>{p.label}</span>}
      <input ref={input} type="file" name={p.name} accept={p.accept} multiple={p.multiple} required={p.required} disabled={p.disabled}
        {...assoc.aria} aria-invalid={p.error || status.error ? true : undefined} onChange={onChange} />
      {p.hint && <span className="sl-hint" id={assoc.hintId}>{p.hint}</span>}
      {p.error && <span className="sl-error" id={assoc.errorId}>{p.error}</span>}
      <span className={cx('sl-file-status', status.error && 'sl-file-status--error')} role="status">{status.text}</span>
    </label>
  );
}, {
  n: '02', group: 'Поля ввода', name: 'FileInput', allowed: 'none',
  props: {
    label: { type: 'string' }, hint: { type: 'string' }, error: { type: 'string' }, name: { type: 'string' },
    accept: { type: 'string' }, multiple: { type: 'boolean' }, required: { type: 'boolean' }, disabled: { type: 'boolean' },
    onChange: { type: 'function' }, onDrop: { type: 'function' }, 'aria-label': { type: 'string' },
  },
});

export interface FieldsetProps {
  /** Видимое название группы (legend) — оно же доступное имя. */
  legend?: string;
  /** Отключает все вложенные поля, кнопки и выбор файла: они недоступны и не уходят с формой. */
  disabled?: boolean;
  /** Имя группы, если нет видимого названия. */
  'aria-label'?: string;
  children?: ReactNode;
}

/** Группа полей: настоящий fieldset. Отключение группы отключает всё внутри, без JS. */
export const Fieldset = defineMeta(function Fieldset(p: FieldsetProps) {
  if (!p.legend && !p['aria-label']) warnOnce('Fieldset', 'name', 'нужен legend или aria-label: без них у группы нет имени');
  return (
    <fieldset className="sl-fieldset" disabled={p.disabled} aria-label={p.legend ? undefined : p['aria-label']}>
      {p.legend && <legend className="sl-fieldset__legend">{p.legend}</legend>}
      {p.children}
    </fieldset>
  );
}, {
  n: '02', group: 'Поля ввода', name: 'Fieldset', allowed: 'any',
  props: { legend: { type: 'string' }, disabled: { type: 'boolean' }, 'aria-label': { type: 'string' } },
});

export interface SearchProps {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  /** По умолчанию «Поиск». */
  'aria-label'?: string;
}

export const Search = defineMeta(function Search(p: SearchProps) {
  return (
    <label className="sl-search">
      <Icon name="search" />
      <input className="sl-input" name={p.name} value={p.value} defaultValue={p.defaultValue} placeholder={p.placeholder}
        disabled={p.disabled} aria-label={p['aria-label'] ?? 'Поиск'} onChange={(e) => p.onChange?.(e.target.value, e)} />
    </label>
  );
}, {
  n: '02', group: 'Поля ввода', name: 'Search', allowed: 'none',
  props: {
    name: { type: 'string' }, value: { type: 'string' }, defaultValue: { type: 'string' }, onChange: { type: 'function' },
    placeholder: { type: 'string' }, disabled: { type: 'boolean' }, 'aria-label': { type: 'string', default: 'Поиск' },
  },
});

export interface SelectOption {
  value: string;
  label: string;
}
export interface SelectProps extends Chrome {
  options: SelectOption[];
  name?: string;
  /** Выбранное значение; при multiple — список значений. */
  value?: string | string[];
  defaultValue?: string | string[];
  /** Первое выбранное значение, событие и список всех выбранных (для multiple). */
  onChange?: (value: string, event: ChangeEvent<HTMLSelectElement>, values: string[]) => void;
  /** Несколько значений: открытый список, выбор с Ctrl/Shift и пробелом; каждое значение уходит с формой отдельно под одним name. */
  multiple?: boolean;
  required?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
}

export const Select = defineMeta(function Select(p: SelectProps) {
  const assoc = useAssoc('Select', p, p['aria-label']);
  const control = (
    <select className="sl-select" name={p.name} value={p.value} defaultValue={p.defaultValue} multiple={p.multiple} required={p.required}
      disabled={p.disabled} {...assoc.aria}
      onChange={(e) => p.onChange?.(e.target.value, e, Array.from(e.target.selectedOptions, (o) => o.value))}>
      {p.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
  if (!p.label && !p.hint && !p.error) return control;
  return <Shell label={p.label} hint={p.hint} error={p.error} ids={assoc}>{control}</Shell>;
}, {
  n: '02', group: 'Поля ввода', name: 'Select', allowed: 'none',
  props: {
    options: { type: '{ value: string; label: string }[]', required: true }, label: { type: 'string' }, hint: { type: 'string' },
    error: { type: 'string' }, name: { type: 'string' }, value: { type: 'string | string[]' }, defaultValue: { type: 'string | string[]' },
    onChange: { type: 'function' }, multiple: { type: 'boolean' }, required: { type: 'boolean' }, disabled: { type: 'boolean' },
    'aria-label': { type: 'string' },
  },
});

export interface TextareaProps extends Chrome {
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
}

export const Textarea = defineMeta(function Textarea(p: TextareaProps) {
  const assoc = useAssoc('Textarea', p, p['aria-label']);
  return (
    <Shell label={p.label} hint={p.hint} error={p.error} ids={assoc}>
      <textarea className="sl-textarea" name={p.name} value={p.value} defaultValue={p.defaultValue} placeholder={p.placeholder}
        required={p.required} disabled={p.disabled} {...assoc.aria} onChange={(e) => p.onChange?.(e.target.value, e)} />
    </Shell>
  );
}, {
  n: '02', group: 'Поля ввода', name: 'Textarea', allowed: 'none',
  props: {
    label: { type: 'string' }, hint: { type: 'string' }, error: { type: 'string' }, name: { type: 'string' },
    value: { type: 'string' }, defaultValue: { type: 'string' }, onChange: { type: 'function' }, placeholder: { type: 'string' },
    required: { type: 'boolean' }, disabled: { type: 'boolean' }, 'aria-label': { type: 'string' },
  },
});

export interface ComposeProps {
  /** Вызывается с текстом при нажатии кнопки или Enter; пустой текст не отправляется. */
  onSend: (value: string) => void;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  disabled?: boolean;
  /** Имя поля, по умолчанию «Сообщение». */
  'aria-label'?: string;
}

export const Compose = defineMeta(function Compose(p: ComposeProps) {
  const [inner, setInner] = useState(p.defaultValue ?? '');
  const controlled = p.value !== undefined;
  const current = controlled ? p.value! : inner;
  const send = () => {
    if (p.disabled || !current.trim()) return;
    p.onSend(current);
    if (!controlled) setInner('');
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); send(); }
  };
  return (
    <div className="sl-compose">
      <input className="sl-input" name={p.name} value={current} placeholder={p.placeholder} disabled={p.disabled}
        aria-label={p['aria-label'] ?? 'Сообщение'} onKeyDown={onKey}
        onChange={(e) => { if (!controlled) setInner(e.target.value); p.onChange?.(e.target.value, e); }} />
      <Button variant="primary" iconOnly icon="arrow-right" type="button" disabled={p.disabled} aria-label="Отправить" onClick={send} />
    </div>
  );
}, {
  n: '02', group: 'Поля ввода', name: 'Compose', allowed: 'none',
  props: {
    onSend: { type: 'function', required: true }, name: { type: 'string' }, value: { type: 'string' }, defaultValue: { type: 'string' },
    onChange: { type: 'function' }, placeholder: { type: 'string' }, disabled: { type: 'boolean' },
    'aria-label': { type: 'string', default: 'Сообщение' },
  },
});
